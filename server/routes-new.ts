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