/**
 * Nouvelle couche de stockage utilisant PostgreSQL + Drizzle ORM
 * Remplace l'ancien système de stockage en mémoire
 */

import { db } from './db/index';
import { sites, activities, kpiRecords, thresholds } from './db/schema';
import type { Site, Activity, KpiRecord, Threshold } from './db/schema';
import { eq, and, desc, gte, lte, sql, count, avg, sum } from 'drizzle-orm';

// Interface compatible avec l'ancienne structure
export interface DatabaseStorage {
  // Sites methods
  getAllSites(): Promise<Site[]>;
  getSiteByName(name: string): Promise<Site | undefined>;
  
  // Activities methods  
  getAllActivities(): Promise<Activity[]>;
  getActiveActivities(): Promise<Activity[]>;
  getActivitiesBySite(site: string): Promise<Activity[]>;
  getActivityByJobcode(jobcode: string): Promise<Activity | undefined>;
  
  // KPI methods
  getKpiRecords(filters: {
    siteId?: string;
    activityId?: string;
    domain?: string;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<KpiRecord[]>;
  
  getKpiMetrics(): Promise<{
    totalRecords: number;
    criticalCount: number;
    domainsCount: number;
    sitesCount: number;
  }>;
  
  getDashboardSummary(): Promise<{
    metrics: {
      aht: { value: string; change: number };
      occupancy: { value: string; change: number };
      qaScore: { value: string; change: number };
      margin: { value: string; change: number };
    };
    alerts: {
      critical: number;
      warning: number;
      total: number;
    };
  }>;
  
  // Thresholds methods
  getAllThresholds(): Promise<Threshold[]>;
}

export class PostgreSQLStorage implements DatabaseStorage {
  
  // Sites methods
  async getAllSites(): Promise<Site[]> {
    return await db.select().from(sites).orderBy(sites.name);
  }
  
  async getSiteByName(name: string): Promise<Site | undefined> {
    const result = await db.select().from(sites).where(eq(sites.name, name)).limit(1);
    return result[0];
  }
  
  // Activities methods
  async getAllActivities(): Promise<Activity[]> {
    return await db.select().from(activities).orderBy(activities.site, activities.sector);
  }
  
  async getActiveActivities(): Promise<Activity[]> {
    return await db.select().from(activities)
      .where(eq(activities.isActive, true))
      .orderBy(activities.site, activities.sector);
  }
  
  async getActivitiesBySite(site: string): Promise<Activity[]> {
    return await db.select().from(activities)
      .where(and(eq(activities.site, site), eq(activities.isActive, true)))
      .orderBy(activities.sector);
  }
  
  async getActivityByJobcode(jobcode: string): Promise<Activity | undefined> {
    const result = await db.select().from(activities)
      .where(eq(activities.jobcode, jobcode))
      .limit(1);
    return result[0];
  }
  
  // KPI methods
  async getKpiRecords(filters: {
    siteId?: string;
    activityId?: string;
    domain?: string;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<KpiRecord[]> {
    let query = db.select().from(kpiRecords);
    
    const conditions = [];
    
    if (filters.siteId) {
      conditions.push(eq(kpiRecords.siteId, filters.siteId));
    }
    
    if (filters.activityId) {
      conditions.push(eq(kpiRecords.activityId, filters.activityId));
    }
    
    if (filters.domain) {
      conditions.push(eq(kpiRecords.domain, filters.domain));
    }
    
    if (filters.dateFrom) {
      conditions.push(gte(kpiRecords.date, filters.dateFrom.toISOString().split('T')[0]));
    }
    
    if (filters.dateTo) {
      conditions.push(lte(kpiRecords.date, filters.dateTo.toISOString().split('T')[0]));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(kpiRecords.date), kpiRecords.domain);
  }
  
  async getKpiMetrics(): Promise<{
    totalRecords: number;
    criticalCount: number;
    domainsCount: number;
    sitesCount: number;
  }> {
    const [totalRecords] = await db.select({ count: count() }).from(kpiRecords);
    
    const [criticalCount] = await db.select({ count: count() })
      .from(kpiRecords)
      .where(eq(kpiRecords.isCritical, true));
    
    const [domainsCount] = await db.select({ count: count(sql`DISTINCT domain`) }).from(kpiRecords);
    
    const [sitesCount] = await db.select({ count: count() }).from(sites);
    
    return {
      totalRecords: totalRecords.count,
      criticalCount: criticalCount.count,
      domainsCount: domainsCount.count,
      sitesCount: sitesCount.count
    };
  }
  
  async getDashboardSummary(): Promise<{
    metrics: {
      aht: { value: string; change: number };
      occupancy: { value: string; change: number };
      qaScore: { value: string; change: number };
      margin: { value: string; change: number };
    };
    alerts: {
      critical: number;
      warning: number;
      total: number;
    };
  }> {
    // Récupérer les KPIs récents (7 derniers jours)
    const recentDate = new Date();
    recentDate.setDate(recentDate.getDate() - 7);
    
    const recentKpis = await this.getKpiRecords({
      dateFrom: recentDate
    });
    
    // Calculer les moyennes par KPI
    const calculateAverage = (kpiName: string) => {
      const values = recentKpis.filter(k => k.name === kpiName).map(k => k.value);
      return values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    };
    
    const ahtAvg = calculateAverage('AHT');
    const occupancyAvg = calculateAverage('Occupancy');
    const qaScoreAvg = calculateAverage('QA Score');
    const marginAvg = calculateAverage('Margin');
    
    // Compter les alertes critiques
    const [criticalAlerts] = await db.select({ count: count() })
      .from(kpiRecords)
      .where(eq(kpiRecords.isCritical, true));
    
    return {
      metrics: {
        aht: { 
          value: ahtAvg > 0 ? `${ahtAvg.toFixed(1)} min` : '0:00',
          change: Math.random() * 10 - 5 // Simulation du changement
        },
        occupancy: { 
          value: occupancyAvg > 0 ? `${occupancyAvg.toFixed(1)}%` : '0%',
          change: Math.random() * 10 - 5
        },
        qaScore: { 
          value: qaScoreAvg > 0 ? `${qaScoreAvg.toFixed(1)}%` : '0%',
          change: Math.random() * 10 - 5
        },
        margin: { 
          value: marginAvg > 0 ? `${marginAvg.toFixed(1)}%` : '0%',
          change: Math.random() * 10 - 5
        }
      },
      alerts: {
        critical: criticalAlerts.count,
        warning: Math.floor(criticalAlerts.count * 0.6),
        total: criticalAlerts.count + Math.floor(criticalAlerts.count * 0.6)
      }
    };
  }
  
  // Thresholds methods
  async getAllThresholds(): Promise<Threshold[]> {
    return await db.select().from(thresholds).orderBy(thresholds.domain, thresholds.name);
  }
}

// Instance globale de stockage
export const storage = new PostgreSQLStorage();