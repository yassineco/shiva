/**
 * Nouvelles routes API utilisant PostgreSQL + Drizzle ORM
 * Compatible avec la structure existante mais utilise la nouvelle DB
 */

import { Router } from 'express';
import { storage } from './storage-db';

const router = Router();

// Routes Sites
router.get('/sites', async (req, res) => {
  try {
    const sites = await storage.getAllSites();
    
    // Convertir au format attendu par le frontend
    const formattedSites = sites.map(site => ({
      id: parseInt(site.id.slice(-1)), // Simuler l'ancien format numérique
      name: site.name,
      location: `${site.name} Location`,
      buCode: site.buCode,
      country: site.country
    }));
    
    res.json(formattedSites);
  } catch (error) {
    console.error('Failed to fetch sites:', error);
    res.status(500).json({ message: 'Failed to fetch sites' });
  }
});

// Routes Activities
router.get('/activities', async (req, res) => {
  try {
    const activities = await storage.getAllActivities();
    res.json(activities);
  } catch (error) {
    console.error('Failed to fetch activities:', error);
    res.status(500).json({ message: 'Failed to fetch activities' });
  }
});

router.get('/activities/active', async (req, res) => {
  try {
    const activities = await storage.getActiveActivities();
    res.json(activities);
  } catch (error) {
    console.error('Failed to fetch active activities:', error);
    res.status(500).json({ message: 'Failed to fetch active activities' });
  }
});

router.get('/activities/site/:site', async (req, res) => {
  try {
    const { site } = req.params;
    const activities = await storage.getActivitiesBySite(site.toUpperCase());
    res.json(activities);
  } catch (error) {
    console.error('Failed to fetch activities by site:', error);
    res.status(500).json({ message: 'Failed to fetch activities by site' });
  }
});

router.get('/activities/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Convertir l'ID numérique en nom de site pour le mapping
    const siteMap = { 1: 'PALMIER', 2: 'MARINA', 3: 'MAARIF', 4: 'ATLAS' };
    const siteName = siteMap[parseInt(id) as keyof typeof siteMap];
    
    if (!siteName) {
      return res.status(404).json({ message: 'Site not found' });
    }
    
    const activities = await storage.getActivitiesBySite(siteName);
    res.json(activities);
  } catch (error) {
    console.error('Failed to fetch activities by ID:', error);
    res.status(500).json({ message: 'Failed to fetch activities by ID' });
  }
});

// Routes KPI
router.get('/kpi-records', async (req, res) => {
  try {
    const { siteId, domain, dateFrom, dateTo } = req.query;
    
    const filters: any = {};
    
    if (siteId) filters.siteId = siteId as string;
    if (domain) filters.domain = domain as string;
    if (dateFrom) filters.dateFrom = new Date(dateFrom as string);
    if (dateTo) filters.dateTo = new Date(dateTo as string);
    
    const kpiRecords = await storage.getKpiRecords(filters);
    res.json(kpiRecords);
  } catch (error) {
    console.error('Failed to fetch KPI records:', error);
    res.status(500).json({ message: 'Failed to fetch KPI records' });
  }
});

router.get('/kpi-metrics', async (req, res) => {
  try {
    const metrics = await storage.getKpiMetrics();
    res.json(metrics);
  } catch (error) {
    console.error('Failed to fetch KPI metrics:', error);
    res.status(500).json({ message: 'Failed to fetch KPI metrics' });
  }
});

// Route Dashboard Summary (compatible avec l'ancienne structure)
router.get('/dashboard/summary', async (req, res) => {
  try {
    const summary = await storage.getDashboardSummary();
    res.json(summary);
  } catch (error) {
    console.error('Failed to fetch dashboard summary:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard summary' });
  }
});

// Route Dashboard CEO avec données authentiques
router.get('/dashboard/ceo', async (req, res) => {
  try {
    const sites = await storage.getAllSites();
    const activities = await storage.getActiveActivities();
    const metrics = await storage.getKpiMetrics();
    
    // Répartition par secteur authentique
    const sectorDistribution = activities.reduce((acc, activity) => {
      if (activity.sector) {
        acc[activity.sector] = (acc[activity.sector] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    // Métriques consolidées par site
    const siteMetrics = await Promise.all(
      sites.map(async (site) => {
        const siteActivities = await storage.getActivitiesBySite(site.name);
        const recentKpis = await storage.getKpiRecords({
          siteId: site.id,
          dateFrom: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        });
        
        const revenue = recentKpis
          .filter(k => k.name === 'Revenue')
          .reduce((sum, k) => sum + k.value, 0);
          
        const margin = recentKpis
          .filter(k => k.name === 'Margin')
          .reduce((sum, k) => sum + k.value, 0) / Math.max(recentKpis.filter(k => k.name === 'Margin').length, 1);
        
        return {
          site: site.name,
          buCode: site.buCode,
          activities: siteActivities.length,
          revenue: Math.round(revenue),
          margin: Math.round(margin * 10) / 10,
          kpiCount: recentKpis.length
        };
      })
    );
    
    res.json({
      overview: {
        totalSites: sites.length,
        totalActivities: activities.length,
        totalKpiRecords: metrics.totalRecords,
        criticalAlerts: metrics.criticalCount
      },
      sectorDistribution,
      siteMetrics,
      summary: await storage.getDashboardSummary()
    });
  } catch (error) {
    console.error('Failed to fetch CEO dashboard:', error);
    res.status(500).json({ message: 'Failed to fetch CEO dashboard' });
  }
});

// Route pour mapping activités par site avec données authentiques
router.get('/mapping/site/:siteName', async (req, res) => {
  try {
    const { siteName } = req.params;
    const activities = await storage.getActivitiesBySite(siteName.toUpperCase());
    
    // Grouper par secteur
    const activitiesBySector = activities.reduce((acc, activity) => {
      const sector = activity.sector || 'Non défini';
      if (!acc[sector]) {
        acc[sector] = [];
      }
      acc[sector].push({
        jobcode: activity.jobcode,
        label: activity.label,
        activityType: activity.activityType,
        billingType: activity.billingType,
        isActive: activity.isActive
      });
      return acc;
    }, {} as Record<string, any[]>);
    
    res.json({
      site: siteName.toUpperCase(),
      totalActivities: activities.length,
      activeActivities: activities.filter(a => a.isActive).length,
      sectors: Object.keys(activitiesBySector),
      activitiesBySector
    });
  } catch (error) {
    console.error('Failed to fetch site mapping:', error);
    res.status(500).json({ message: 'Failed to fetch site mapping' });
  }
});

// Route pour statistiques sectorielles
router.get('/analytics/sectors', async (req, res) => {
  try {
    const activities = await storage.getActiveActivities();
    
    const sectorAnalytics = activities.reduce((acc, activity) => {
      const sector = activity.sector || 'Non défini';
      if (!acc[sector]) {
        acc[sector] = {
          totalActivities: 0,
          sites: new Set(),
          billingTypes: new Set(),
          activityTypes: new Set()
        };
      }
      
      acc[sector].totalActivities++;
      acc[sector].sites.add(activity.site);
      if (activity.billingType) acc[sector].billingTypes.add(activity.billingType);
      if (activity.activityType) acc[sector].activityTypes.add(activity.activityType);
      
      return acc;
    }, {} as Record<string, any>);
    
    // Convertir Sets en arrays pour JSON
    Object.keys(sectorAnalytics).forEach(sector => {
      sectorAnalytics[sector].sites = Array.from(sectorAnalytics[sector].sites);
      sectorAnalytics[sector].billingTypes = Array.from(sectorAnalytics[sector].billingTypes);
      sectorAnalytics[sector].activityTypes = Array.from(sectorAnalytics[sector].activityTypes);
    });
    
    res.json(sectorAnalytics);
  } catch (error) {
    console.error('Failed to fetch sector analytics:', error);
    res.status(500).json({ message: 'Failed to fetch sector analytics' });
  }
});

// Routes Alerts (simulation pour compatibilité)
router.get('/alerts/triggered', async (req, res) => {
  try {
    // Pour l'instant, simulation d'alertes basée sur les KPIs critiques
    const recentDate = new Date();
    recentDate.setDate(recentDate.getDate() - 1);
    
    const criticalKpis = await storage.getKpiRecords({
      dateFrom: recentDate
    });
    
    const alerts = criticalKpis
      .filter(kpi => kpi.isCritical)
      .slice(0, 10) // Limiter à 10 alertes
      .map((kpi, index) => ({
        id: index + 1,
        message: `${kpi.domain} - ${kpi.name}: ${kpi.value}${kpi.unit} (Critical)`,
        severity: 'critical',
        timestamp: kpi.createdAt,
        acknowledged: false
      }));
    
    res.json(alerts);
  } catch (error) {
    console.error('Failed to fetch triggered alerts:', error);
    res.status(500).json({ message: 'Failed to fetch triggered alerts' });
  }
});

// Route Thresholds
router.get('/thresholds', async (req, res) => {
  try {
    const thresholds = await storage.getAllThresholds();
    res.json(thresholds);
  } catch (error) {
    console.error('Failed to fetch thresholds:', error);
    res.status(500).json({ message: 'Failed to fetch thresholds' });
  }
});

export default router;