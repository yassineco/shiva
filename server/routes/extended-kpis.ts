import { Router } from 'express';
import { db } from '../db';
import { sites, kpiData } from '@shared/schema';
import { eq, sql, desc } from 'drizzle-orm';

const router = Router();

// Endpoint pour récupérer les KPIs étendus par site et domaine
router.get('/extended-kpis/summary', async (req, res) => {
  try {
    // Récupérer les KPIs des 7 derniers jours pour avoir une tendance
    const recentKpis = await db
      .select({
        siteName: sites.name,
        siteId: sites.id,
        kpiName: kpiData.kpiName,
        category: kpiData.category,
        value: kpiData.value,
        unit: kpiData.unit,
        date: kpiData.date
      })
      .from(kpiData)
      .innerJoin(sites, eq(kpiData.siteId, sites.id))
      .where(
        sql`${kpiData.date} >= CURRENT_DATE - INTERVAL '7 days'
        AND ${kpiData.kpiName} IN ('budget', 'revenue', 'ca_vs_budget', 'cm_budgeted', 'cm_realized', 'cm_gap', 'ca_per_hour', 'hours_worked', 'credit_hours', 'absenteeism_rate', 'productivity_rate', 'availability_rate')`
      )
      .orderBy(desc(kpiData.date))
      .limit(200);

    // Regrouper et calculer les moyennes/trends
    const kpiSummary = {};
    const kpiLabels = {
      budget: 'Budget',
      revenue: 'Chiffres d\'Affaires', 
      ca_vs_budget: 'CA / Budget',
      cm_budgeted: '% CM Budgeté',
      cm_realized: '% CM Réalisé',
      cm_gap: 'Écart % CM',
      ca_per_hour: 'CA / Heures Travaillées',
      hours_worked: 'Heures Travaillées',
      credit_hours: 'Dont Heures de Crédit',
      absenteeism_rate: 'Taux d\'Absence',
      productivity_rate: 'Taux de Productivité',
      availability_rate: 'Taux de Dispo'
    };

    for (const kpi of recentKpis) {
      const key = kpi.kpiName;
      if (!kpiSummary[key]) {
        kpiSummary[key] = {
          name: key,
          label: kpiLabels[key] || key,
          domain: kpi.category,
          unit: kpi.unit,
          values: [],
          sites: {}
        };
      }
      
      const value = parseFloat(kpi.value);
      kpiSummary[key].values.push(value);
      
      if (!kpiSummary[key].sites[kpi.siteName]) {
        kpiSummary[key].sites[kpi.siteName] = [];
      }
      kpiSummary[key].sites[kpi.siteName].push(value);
    }

    // Calculer les statistiques pour chaque KPI
    const extendedKpis = Object.values(kpiSummary).map((kpi: any) => {
      const values = kpi.values;
      const currentValue = values[0] || 0;
      const previousValue = values[values.length - 1] || currentValue;
      const trend = previousValue !== 0 ? ((currentValue - previousValue) / previousValue) * 100 : 0;
      
      // Définir des targets et status basés sur le type de KPI
      let target, status;
      switch (kpi.name) {
        case 'budget':
          target = currentValue * 0.95; // Target = 95% du budget alloué
          status = currentValue <= target ? 'good' : 'warning';
          break;
        case 'ca_vs_budget':
          target = 1.0;
          status = currentValue >= target ? 'good' : currentValue >= 0.9 ? 'warning' : 'critical';
          break;
        case 'cm_realized':
          target = 30.0;
          status = currentValue >= target ? 'good' : currentValue >= 25 ? 'warning' : 'critical';
          break;
        case 'productivity_rate':
          target = 80.0;
          status = currentValue >= target ? 'good' : currentValue >= 70 ? 'warning' : 'critical';
          break;
        case 'absenteeism_rate':
          target = 8.0;
          status = currentValue <= target ? 'good' : currentValue <= 12 ? 'warning' : 'critical';
          break;
        default:
          status = 'good';
      }

      return {
        name: kpi.name,
        label: kpi.label,
        value: currentValue,
        unit: kpi.unit,
        domain: kpi.domain,
        trend: Number(trend.toFixed(1)),
        target,
        status,
        siteBreakdown: kpi.sites
      };
    });

    res.json({
      success: true,
      data: extendedKpis,
      metadata: {
        period: '7 days',
        totalKpis: extendedKpis.length,
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error fetching extended KPIs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch extended KPIs',
      error: error.message
    });
  }
});

// Endpoint pour récupérer la time series des KPIs étendus
router.get('/extended-kpis/timeseries', async (req, res) => {
  try {
    const { kpiName, days = 30 } = req.query;
    
    let whereClause = sql`${kpiData.date} >= CURRENT_DATE - INTERVAL '${days} days'`;
    
    if (kpiName) {
      whereClause = sql`${whereClause} AND ${kpiData.kpiName} = ${kpiName}`;
    } else {
      whereClause = sql`${whereClause} AND ${kpiData.kpiName} IN ('budget', 'revenue', 'ca_vs_budget', 'cm_realized', 'productivity_rate', 'absenteeism_rate')`;
    }

    const timeSeriesData = await db
      .select({
        date: sql`DATE(${kpiData.date})`.as('date'),
        kpiName: kpiData.kpiName,
        category: kpiData.category,
        avgValue: sql`AVG(CAST(${kpiData.value} AS DECIMAL))`.as('avgValue'),
        unit: kpiData.unit
      })
      .from(kpiData)
      .where(whereClause)
      .groupBy(sql`DATE(${kpiData.date})`, kpiData.kpiName, kpiData.category, kpiData.unit)
      .orderBy(sql`DATE(${kpiData.date}) DESC`)
      .limit(parseInt(days) * 6); // Max 6 KPIs * days

    // Restructurer les données pour les graphiques
    const chartData = {};
    for (const row of timeSeriesData) {
      const dateKey = row.date;
      if (!chartData[dateKey]) {
        chartData[dateKey] = { date: dateKey };
      }
      chartData[dateKey][row.kpiName] = parseFloat(row.avgValue);
    }

    const formattedData = Object.values(chartData).reverse(); // Plus récent en dernier

    res.json({
      success: true,
      data: formattedData,
      metadata: {
        period: `${days} days`,
        kpiName: kpiName || 'all',
        dataPoints: formattedData.length
      }
    });

  } catch (error) {
    console.error('Error fetching KPI time series:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch KPI time series',
      error: error.message
    });
  }
});

export default router;