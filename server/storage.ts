import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, and, desc, gte, lte, sql } from "drizzle-orm";
import { 
  users, sites, programs, kpiData, alertRules, triggeredAlerts,
  type User, type InsertUser, type Site, type InsertSite,
  type Program, type InsertProgram, type KpiData, type InsertKpiData,
  type AlertRule, type InsertAlertRule, type TriggeredAlert, type InsertTriggeredAlert,
  type KpiMetrics, type SitePerformance, type AlertWithDetails
} from "@shared/schema";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

const sqlConnection = neon(DATABASE_URL);
const db = drizzle(sqlConnection);

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Site methods
  getAllSites(): Promise<Site[]>;
  getSite(id: number): Promise<Site | undefined>;
  createSite(site: InsertSite): Promise<Site>;

  // Program methods
  getAllPrograms(): Promise<Program[]>;
  getProgram(id: number): Promise<Program | undefined>;
  createProgram(program: InsertProgram): Promise<Program>;

  // KPI methods
  getKpiData(filters: {
    siteId?: number;
    programId?: number;
    dateFrom?: Date;
    dateTo?: Date;
    category?: "Finance" | "Production" | "RH";
  }): Promise<KpiData[]>;
  createKpiData(kpi: InsertKpiData): Promise<KpiData>;
  getKpiMetrics(siteId?: number, programId?: number): Promise<KpiMetrics>;
  getSitePerformance(): Promise<SitePerformance[]>;
  getKpiByCategory(category: "Finance" | "Production" | "RH", siteId?: number, programId?: number): Promise<KpiData[]>;
  getKpiAggregated(filters: {
    category: "Finance" | "Production" | "RH";
    siteId?: number;
    programId?: number;
    dateFrom?: Date;
    dateTo?: Date;
  }, stat: string): Promise<{ kpiName: string; value: number; unit: string }[]>;
  getKpiTimeseries(filters: {
    category: "Finance" | "Production" | "RH";
    siteId?: number;
    programId?: number;
  }, interval: string): Promise<{ date: string; kpiName: string; value: number; unit: string }[]>;

  // Alert methods
  getAllAlertRules(): Promise<AlertRule[]>;
  createAlertRule(rule: InsertAlertRule): Promise<AlertRule>;
  getTriggeredAlerts(limit?: number): Promise<AlertWithDetails[]>;
  createTriggeredAlert(alert: InsertTriggeredAlert): Promise<TriggeredAlert>;
  acknowledgeAlert(alertId: number, userId: number): Promise<void>;
  checkAlerts(): Promise<TriggeredAlert[]>;
}

class PostgreSQLStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // Site methods
  async getAllSites(): Promise<Site[]> {
    return await db.select().from(sites).where(eq(sites.isActive, true));
  }

  async getSite(id: number): Promise<Site | undefined> {
    const result = await db.select().from(sites).where(eq(sites.id, id)).limit(1);
    return result[0];
  }

  async createSite(insertSite: InsertSite): Promise<Site> {
    const result = await db.insert(sites).values(insertSite).returning();
    return result[0];
  }

  // Program methods
  async getAllPrograms(): Promise<Program[]> {
    return await db.select().from(programs).where(eq(programs.isActive, true));
  }

  async getProgram(id: number): Promise<Program | undefined> {
    const result = await db.select().from(programs).where(eq(programs.id, id)).limit(1);
    return result[0];
  }

  async createProgram(insertProgram: InsertProgram): Promise<Program> {
    const result = await db.insert(programs).values(insertProgram).returning();
    return result[0];
  }

  // KPI methods
  async getKpiData(filters: {
    siteId?: number;
    programId?: number;
    dateFrom?: Date;
    dateTo?: Date;
    category?: "Finance" | "Production" | "RH";
  }): Promise<KpiData[]> {
    let query = db.select().from(kpiData);

    const conditions = [];
    if (filters.siteId) {
      conditions.push(eq(kpiData.siteId, filters.siteId));
    }
    if (filters.programId) {
      conditions.push(eq(kpiData.programId, filters.programId));
    }
    if (filters.dateFrom) {
      conditions.push(gte(kpiData.date, filters.dateFrom));
    }
    if (filters.dateTo) {
      conditions.push(lte(kpiData.date, filters.dateTo));
    }
    if (filters.category) {
      conditions.push(eq(kpiData.category, filters.category));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query.orderBy(desc(kpiData.date));
  }

  async getKpiByCategory(category: "Finance" | "Production" | "RH", siteId?: number, programId?: number): Promise<KpiData[]> {
    return await this.getKpiData({ category, siteId, programId });
  }

  async getKpiAggregated(filters: {
    category: "Finance" | "Production" | "RH";
    siteId?: number;
    programId?: number;
    dateFrom?: Date;
    dateTo?: Date;
  }, stat: string): Promise<{ kpiName: string; value: number; unit: string }[]> {
    let query = `
      SELECT 
        kpi_name as "kpiName",
        unit,
        ${this.getAggregationFunction(stat)}(CAST(value AS DECIMAL)) as value
      FROM kpi_data 
      WHERE category = $1
    `;
    
    const params: any[] = [filters.category];
    let paramIndex = 2;

    if (filters.siteId) {
      query += ` AND site_id = $${paramIndex}`;
      params.push(filters.siteId);
      paramIndex++;
    }

    if (filters.programId) {
      query += ` AND program_id = $${paramIndex}`;
      params.push(filters.programId);
      paramIndex++;
    }

    if (filters.dateFrom) {
      query += ` AND date >= $${paramIndex}`;
      params.push(filters.dateFrom);
      paramIndex++;
    }

    if (filters.dateTo) {
      query += ` AND date <= $${paramIndex}`;
      params.push(filters.dateTo);
      paramIndex++;
    }

    query += ` GROUP BY kpi_name, unit ORDER BY kpi_name`;

    const result = await sqlConnection(query, params);
    return result as { kpiName: string; value: number; unit: string }[];
  }

  async getKpiTimeseries(filters: {
    category: "Finance" | "Production" | "RH";
    siteId?: number;
    programId?: number;
  }, interval: string): Promise<{ date: string; kpiName: string; value: number; unit: string }[]> {
    const dateFormat = this.getDateFormat(interval);
    let query = `
      SELECT 
        ${dateFormat} as date,
        kpi_name as "kpiName",
        unit,
        AVG(CAST(value AS DECIMAL)) as value
      FROM kpi_data 
      WHERE category = $1
    `;
    
    const params: any[] = [filters.category];
    let paramIndex = 2;

    if (filters.siteId) {
      query += ` AND site_id = $${paramIndex}`;
      params.push(filters.siteId);
      paramIndex++;
    }

    if (filters.programId) {
      query += ` AND program_id = $${paramIndex}`;
      params.push(filters.programId);
      paramIndex++;
    }

    // Add date range for last 30 days
    query += ` AND date >= NOW() - INTERVAL '30 days'`;
    query += ` GROUP BY ${dateFormat}, kpi_name, unit ORDER BY date, kpi_name`;

    const result = await sqlConnection(query, params);
    return result as { date: string; kpiName: string; value: number; unit: string }[];
  }

  private getAggregationFunction(stat: string): string {
    switch (stat.toLowerCase()) {
      case 'avg': return 'AVG';
      case 'sum': return 'SUM';
      case 'min': return 'MIN';
      case 'max': return 'MAX';
      default: return 'AVG';
    }
  }

  private getDateFormat(interval: string): string {
    switch (interval.toLowerCase()) {
      case 'day': return "DATE_TRUNC('day', date)";
      case 'week': return "DATE_TRUNC('week', date)";
      case 'month': return "DATE_TRUNC('month', date)";
      default: return "DATE_TRUNC('day', date)";
    }
  }

  async createKpiData(insertKpi: InsertKpiData): Promise<KpiData> {
    const result = await db.insert(kpiData).values(insertKpi).returning();
    return result[0];
  }



  async getKpiMetrics(siteId?: number, programId?: number): Promise<KpiMetrics> {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    // Get legacy KPI data for backward compatibility
    const todayData = await this.getKpiData({
      siteId,
      programId,
      dateFrom: yesterday,
      dateTo: today,
    });

    const weekAgoData = await this.getKpiData({
      siteId,
      programId,
      dateFrom: weekAgo,
      dateTo: yesterday,
    });

    const calculateAverage = (data: KpiData[], field: keyof KpiData) => {
      if (data.length === 0) return 0;
      const sum = data.reduce((acc, item) => {
        const value = item[field];
        return acc + (typeof value === 'string' ? parseFloat(value) : (value as number) || 0);
      }, 0);
      return sum / data.length;
    };

    // Fonction pour calculer les métriques SFR via kpi_name/value
    const calculateSfrAverage = (data: KpiData[], kpiName: string) => {
      const filteredData = data.filter(item => item.kpiName === kpiName);
      if (filteredData.length === 0) return 0;
      const sum = filteredData.reduce((acc, item) => acc + (item.value || 0), 0);
      return sum / filteredData.length;
    };

    const formatChange = (current: number, previous: number) => {
      if (previous === 0) return "+0.0%";
      const change = ((current - previous) / previous) * 100;
      return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
    };

    // Calculer les métriques legacy + SFR
    const todayAht = calculateAverage(todayData, 'aht') || calculateSfrAverage(todayData, 'SPH_VV_HL');
    const weekAgoAht = calculateAverage(weekAgoData, 'aht') || calculateSfrAverage(weekAgoData, 'SPH_VV_HL');
    
    const todayOccupancy = calculateAverage(todayData, 'occupancy') || calculateSfrAverage(todayData, 'OCCUPATION');
    const weekAgoOccupancy = calculateAverage(weekAgoData, 'occupancy') || calculateSfrAverage(weekAgoData, 'OCCUPATION');
    
    const todayQaScore = calculateAverage(todayData, 'qaScore') || calculateSfrAverage(todayData, 'IS_REFUS');
    const weekAgoQaScore = calculateAverage(weekAgoData, 'qaScore') || calculateSfrAverage(weekAgoData, 'IS_REFUS');
    
    const todayCostPerContact = calculateAverage(todayData, 'costPerContact') || calculateSfrAverage(todayData, 'CAH_VV_HL');
    const weekAgoCostPerContact = calculateAverage(weekAgoData, 'costPerContact') || calculateSfrAverage(weekAgoData, 'CAH_VV_HL');
    
    const todayMargin = calculateAverage(todayData, 'margin') || calculateSfrAverage(todayData, 'PLM');
    const weekAgoMargin = calculateAverage(weekAgoData, 'margin') || calculateSfrAverage(weekAgoData, 'PLM');
    
    const todayCsat = calculateAverage(todayData, 'csat') || calculateSfrAverage(todayData, 'ACTIVATION');
    const weekAgoCsat = calculateAverage(weekAgoData, 'csat') || calculateSfrAverage(weekAgoData, 'ACTIVATION');

    // Formatage adaptatif selon le type de données (legacy vs SFR)
    const isSfrData = todayData.some(item => item.kpiName && item.kpiName.includes('_'));
    
    return {
      aht: {
        value: isSfrData && todayAht < 1 
          ? `${(todayAht * 100).toFixed(1)} SPH` 
          : `${Math.floor(todayAht / 60)}:${String(Math.floor(todayAht % 60)).padStart(2, '0')}`,
        change: formatChange(todayAht, weekAgoAht),
      },
      occupancy: {
        value: `${todayOccupancy.toFixed(1)}%`,
        change: formatChange(todayOccupancy, weekAgoOccupancy),
      },
      qaScore: {
        value: isSfrData 
          ? `${todayQaScore.toFixed(1)}/10` 
          : `${todayQaScore.toFixed(1)}%`,
        change: formatChange(todayQaScore, weekAgoQaScore),
      },
      costPerContact: {
        value: `${isSfrData ? '€' : '$'}${todayCostPerContact.toFixed(2)}`,
        change: formatChange(todayCostPerContact, weekAgoCostPerContact),
      },
      margin: {
        value: `${todayMargin.toFixed(1)}%`,
        change: formatChange(todayMargin, weekAgoMargin),
      },
      csat: {
        value: isSfrData 
          ? `${todayCsat.toFixed(1)}%` 
          : `${todayCsat.toFixed(1)}`,
        change: formatChange(todayCsat, weekAgoCsat),
      },
    };
  }

  async getSitePerformance(): Promise<SitePerformance[]> {
    const allSites = await this.getAllSites();
    const performance: SitePerformance[] = [];

    for (const site of allSites) {
      const recentData = await this.getKpiData({
        siteId: site.id,
        dateFrom: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
      });

      if (recentData.length === 0) {
        performance.push({
          id: site.id,
          name: site.name,
          status: 'warning',
          aht: "N/A",
          occupancy: "N/A",
          qaScore: "N/A",
        });
        continue;
      }

      const avgAht = recentData.reduce((sum, kpi) => sum + (parseFloat(kpi.aht || '0')), 0) / recentData.length;
      const avgOccupancy = recentData.reduce((sum, kpi) => sum + (parseFloat(kpi.occupancy || '0')), 0) / recentData.length;
      const avgQaScore = recentData.reduce((sum, kpi) => sum + (parseFloat(kpi.qaScore || '0')), 0) / recentData.length;

      // Determine status based on thresholds
      let status: 'optimal' | 'alert' | 'warning' = 'optimal';
      if (avgAht > 300 || avgOccupancy < 80 || avgQaScore < 85) {
        status = 'alert';
      } else if (avgAht > 240 || avgOccupancy < 85 || avgQaScore < 90) {
        status = 'warning';
      }

      performance.push({
        id: site.id,
        name: site.name,
        status,
        aht: `${Math.floor(avgAht / 60)}:${String(Math.floor(avgAht % 60)).padStart(2, '0')}`,
        occupancy: `${avgOccupancy.toFixed(1)}%`,
        qaScore: `${avgQaScore.toFixed(1)}%`,
      });
    }

    return performance;
  }

  // Alert methods
  async getAllAlertRules(): Promise<AlertRule[]> {
    return await db.select().from(alertRules).where(eq(alertRules.isActive, true));
  }

  async createAlertRule(insertRule: InsertAlertRule): Promise<AlertRule> {
    const result = await db.insert(alertRules).values(insertRule).returning();
    return result[0];
  }

  async getTriggeredAlerts(limit = 50): Promise<AlertWithDetails[]> {
    const alerts = await db
      .select({
        id: triggeredAlerts.id,
        alertRuleId: triggeredAlerts.alertRuleId,
        kpiDataId: triggeredAlerts.kpiDataId,
        alertLevel: triggeredAlerts.alertLevel,
        message: triggeredAlerts.message,
        isAcknowledged: triggeredAlerts.isAcknowledged,
        acknowledgedBy: triggeredAlerts.acknowledgedBy,
        acknowledgedAt: triggeredAlerts.acknowledgedAt,
        createdAt: triggeredAlerts.createdAt,
        alertRule: {
          id: alertRules.id,
          name: alertRules.name,
          kpiType: alertRules.kpiType,
          thresholdType: alertRules.thresholdType,
          thresholdValue: alertRules.thresholdValue,
          siteId: alertRules.siteId,
          programId: alertRules.programId,
          isActive: alertRules.isActive,
          createdAt: alertRules.createdAt,
        },
        site: {
          id: sites.id,
          name: sites.name,
          location: sites.location,
          isActive: sites.isActive,
          createdAt: sites.createdAt,
        },
        program: {
          id: programs.id,
          name: programs.name,
          description: programs.description,
          isActive: programs.isActive,
          createdAt: programs.createdAt,
        }
      })
      .from(triggeredAlerts)
      .leftJoin(alertRules, eq(triggeredAlerts.alertRuleId, alertRules.id))
      .leftJoin(sites, eq(alertRules.siteId, sites.id))
      .leftJoin(programs, eq(alertRules.programId, programs.id))
      .orderBy(desc(triggeredAlerts.createdAt))
      .limit(limit);

    return alerts.map(alert => ({
      ...alert,
      site: alert.site.id ? alert.site : undefined,
      program: alert.program.id ? alert.program : undefined,
    }));
  }

  async createTriggeredAlert(insertAlert: InsertTriggeredAlert): Promise<TriggeredAlert> {
    const result = await db.insert(triggeredAlerts).values(insertAlert).returning();
    return result[0];
  }

  async acknowledgeAlert(alertId: number, userId: number): Promise<void> {
    await db
      .update(triggeredAlerts)
      .set({
        isAcknowledged: true,
        acknowledgedBy: userId,
        acknowledgedAt: new Date(),
      })
      .where(eq(triggeredAlerts.id, alertId));
  }

  async checkAlerts(): Promise<TriggeredAlert[]> {
    // Get all active alert rules
    const rules = await this.getAllAlertRules();
    const newAlerts: TriggeredAlert[] = [];

    for (const rule of rules) {
      // Get recent KPI data
      const recentData = await this.getKpiData({
        siteId: rule.siteId || undefined,
        programId: rule.programId || undefined,
        dateFrom: new Date(Date.now() - 60 * 60 * 1000), // Last hour
      });

      for (const kpiRecord of recentData) {
        const kpiValue = parseFloat(kpiRecord[rule.kpiType as keyof KpiData] as string || '0');
        const threshold = parseFloat(rule.thresholdValue);
        let triggered = false;

        if (rule.thresholdType === 'upper' && kpiValue > threshold) {
          triggered = true;
        } else if (rule.thresholdType === 'lower' && kpiValue < threshold) {
          triggered = true;
        }

        if (triggered) {
          // Check if this alert was already triggered for this KPI record
          const existingAlerts = await db
            .select()
            .from(triggeredAlerts)
            .where(and(
              eq(triggeredAlerts.alertRuleId, rule.id),
              eq(triggeredAlerts.kpiDataId, kpiRecord.id)
            ));

          if (existingAlerts.length === 0) {
            const newAlert = await this.createTriggeredAlert({
              alertRuleId: rule.id,
              kpiDataId: kpiRecord.id,
              alertLevel: kpiValue > threshold * 1.2 ? 'error' : 'warning',
              message: `${rule.name}: ${rule.kpiType} is ${kpiValue.toFixed(2)}, threshold is ${threshold}`,
              isAcknowledged: false,
            });
            newAlerts.push(newAlert);
          }
        }
      }
    }

    return newAlerts;
  }
}

export const storage = new PostgreSQLStorage();