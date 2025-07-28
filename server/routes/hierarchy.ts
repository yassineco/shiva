import { Router } from 'express';
// Authentication will be handled in main routes file
import { REALISTIC_KPIS_BY_BU, KPIS_BY_OPERATION, generateRealisticTimeSeries } from '../data/realistic-kpis';
import { MAPPING_ACTIVITE, getJobcodesByBU, getOperationsBySecteur, getBUSummary } from '../../shared/mapping-activite';
import { AUTHENTIC_ACTIVITIES, getActivitiesBySite, getSectorsBySite } from '../../shared/mapping-data';

const router = Router();

// Mock data pour les nouvelles entités hiérarchiques
const activities = [
  { id: 1, name: 'Service Support', description: 'Support client général', siteId: 1, isActive: true },
  { id: 2, name: 'Technical Support', description: 'Support technique', siteId: 1, isActive: true },
  { id: 3, name: 'SFR Télévente', description: 'Télévente SFR', siteId: 4, isActive: true },
  { id: 4, name: 'Sales Support', description: 'Support commercial', siteId: 2, isActive: true },
];

const teams = [
  { id: 1, name: 'Équipe Alpha', siteId: 1, activityId: 1, supervisorId: 1, isActive: true },
  { id: 2, name: 'Équipe Beta', siteId: 1, activityId: 2, supervisorId: 2, isActive: true },
  { id: 3, name: 'Équipe SFR Orange', siteId: 4, activityId: 3, supervisorId: 3, isActive: true },
  { id: 4, name: 'Équipe Gamma', siteId: 2, activityId: 4, supervisorId: 4, isActive: true },
];

const supervisors = [
  { id: 1, name: 'Sarah Johnson', email: 'sarah.johnson@company.com', teamId: 1, isActive: true },
  { id: 2, name: 'Mike Chen', email: 'mike.chen@company.com', teamId: 2, isActive: true },
  { id: 3, name: 'Imane Mazouni', email: 'imane.mazouni@company.com', teamId: 3, isActive: true },
  { id: 4, name: 'Alex Rivera', email: 'alex.rivera@company.com', teamId: 4, isActive: true },
];

// Routes pour les activités
router.get('/api/activities', (req, res) => {
  const { siteId } = req.query;
  
  let filteredActivities = activities.filter(a => a.isActive);
  
  if (siteId) {
    filteredActivities = filteredActivities.filter(a => a.siteId === parseInt(siteId as string));
  }
  
  res.json(filteredActivities);
});

// Routes pour les équipes
router.get('/api/teams', (req, res) => {
  const { activityId, siteId } = req.query;
  
  let filteredTeams = teams.filter(t => t.isActive);
  
  if (activityId) {
    filteredTeams = filteredTeams.filter(t => t.activityId === parseInt(activityId as string));
  }
  
  if (siteId) {
    filteredTeams = filteredTeams.filter(t => t.siteId === parseInt(siteId as string));
  }
  
  res.json(filteredTeams);
});

// Routes pour les superviseurs
router.get('/api/supervisors', (req, res) => {
  const { teamId } = req.query;
  
  let filteredSupervisors = supervisors.filter(s => s.isActive);
  
  if (teamId) {
    filteredSupervisors = filteredSupervisors.filter(s => s.teamId === parseInt(teamId as string));
  }
  
  res.json(filteredSupervisors);
});

// Routes pour les KPIs par rôle
router.get('/api/kpis/ceo', (req, res) => {
  const { period, siteId } = req.query;
  
  // Mock data pour CEO
  const data = {
    globalRevenue: 45800000,
    consolidatedMargin: 28.5,
    topSites: [
      { 
        site: 'Palmier', 
        performance: 95.2, 
        revenue: 15200000,
        managementRatio: {
          current: 12.5,  // % encadrement actuel
          lastYear: 14.2,  // % encadrement année dernière
          change: -1.7,    // évolution
          trend: 'improving'
        },
        headcount: { managers: 28, agents: 196 }
      },
      { 
        site: 'Marina', 
        performance: 92.8, 
        revenue: 13800000,
        managementRatio: {
          current: 11.8,
          lastYear: 13.9,
          change: -2.1,
          trend: 'improving'
        },
        headcount: { managers: 22, agents: 164 }
      },
      { 
        site: 'Atlas', 
        performance: 89.1, 
        revenue: 12100000,
        managementRatio: {
          current: 13.2,
          lastYear: 12.8,
          change: +0.4,
          trend: 'stable'
        },
        headcount: { managers: 18, agents: 118 }
      },
      { 
        site: 'Maarif', 
        performance: 87.3, 
        revenue: 4700000,
        managementRatio: {
          current: 15.1,
          lastYear: 16.3,
          change: -1.2,
          trend: 'improving'
        },
        headcount: { managers: 12, agents: 67 }
      }
    ],
    roi: 34.2,
    globalManagementRatio: {
      current: 12.9,     // Ratio global consolidé
      lastYear: 14.1,    // Ratio global année dernière
      change: -1.2,      // Amélioration
      trend: 'improving',
      totalManagers: 80,
      totalAgents: 545,
      benchmark: 10.5    // Benchmark industrie
    },
    copcRadar: {
      Leadership: 85,
      Planning: 92,
      Management: 88,
      People: 90,
      Process: 86,
      Technology: 83,
      Environment: 91,
      ContinuousImprovement: 87
    }
  };
  
  res.json(data);
});

router.get('/api/kpis/director', (req, res) => {
  const { period, siteId, activityId } = req.query;
  
  // Mock data pour Director avec SFR Télévente détaillé
  const data = {
    profitPerFte: 85600,
    occupancy: 87.3,
    absence: 4.2,
    marginByActivity: [
      { activity: 'Service Support', margin: 32.1, volume: 1240, target: 30.0 },
      { activity: 'Technical Support', margin: 28.7, volume: 856, target: 28.0 },
      { 
        activity: 'SFR Télévente', 
        margin: 26.8, 
        volume: 634, 
        target: 25.0,
        subActivities: [
          {
            name: 'CQTE',
            kpis: {
              absence: { current: 5, target: 10, status: 'good' },
              cahVvHl: { current: 12, target: 10, status: 'good' },
              pmLVal: { current: 7, target: null, status: 'neutral' },
              sphVvHl: { current: 0.10, target: 0.08, status: 'warning' },
              occupation: { current: 70, target: 65, status: 'good' },
              activation: { current: 87, target: 85, status: 'good' },
              churnMobile30j: { current: 30, target: 35, status: 'good' },
              issat: { current: 7.9, target: 7.3, status: 'good' },
              plm: { current: 30, target: 25, status: 'warning' },
              tauxInq: { current: 70, target: 60, status: 'warning' }
            }
          },
          {
            name: 'LEADS',
            kpis: {
              absence: { current: 7, target: 10, status: 'good' },
              cahVvHl: { current: 10, target: 10, status: 'neutral' },
              pmLVal: { current: 7, target: null, status: 'neutral' },
              sphVvHl: { current: 0.34, target: 0.33, status: 'neutral' },
              occupation: { current: 70, target: 65, status: 'good' },
              activation: { current: 87, target: 85, status: 'good' },
              churnMobile30j: { current: 30, target: 25, status: 'warning' },
              issat: { current: 7.9, target: 7.3, status: 'good' },
              plm: { current: 30, target: 25, status: 'warning' },
              tauxInq: { current: 70, target: 60, status: 'warning' }
            }
          },
          {
            name: 'PARC',
            kpis: {
              absence: { current: 5, target: 10, status: 'good' },
              cahVvHl: { current: null, target: 10, status: 'neutral' },
              pmLVal: { current: 7, target: null, status: 'neutral' },
              sphVvHl: { current: null, target: 0.3, status: 'neutral' },
              occupation: { current: 10, target: 13, status: 'warning' },
              activation: { current: 87, target: 85, status: 'good' },
              churnMobile30j: { current: 30, target: 25, status: 'warning' },
              issat: { current: 7.9, target: 7.3, status: 'good' },
              plm: { current: 30, target: 25, status: 'warning' },
              tauxInq: { current: 70, target: 60, status: 'warning' }
            }
          }
        ]
      },
      { activity: 'Sales Support', margin: 35.2, volume: 423, target: 33.0 }
    ]
  };
  
  res.json(data);
});

router.get('/api/kpis/activity', authenticateToken, (req, res) => {
  const { period, siteId, activityId, teamId } = req.query;
  
  // Mock data pour Activity Manager
  const data = {
    queueMetrics: [
      { queue: 'Priority Queue', waiting: 12, sla: 89.5 },
      { queue: 'Standard Queue', waiting: 45, sla: 92.1 },
      { queue: 'Complex Queue', waiting: 8, sla: 85.3 }
    ],
    csat: 87.4,
    productivityPerHour: 23.8,
    sla: 90.2,
    shrinkage: 12.5
  };
  
  res.json(data);
});

router.get('/api/kpis/rop', authenticateToken, (req, res) => {
  const { period, siteId, activityId, teamId } = req.query;
  
  // Mock data pour ROP
  const data = {
    activeAgents: 47,
    averageHandleTime: 4.2,
    realTimeAlerts: [
      { type: 'SLA', message: 'Queue SLA below 85%', severity: 'high' as const },
      { type: 'Occupancy', message: 'Team occupancy above 95%', severity: 'medium' as const },
      { type: 'Break', message: '3 agents overdue break', severity: 'low' as const }
    ],
    callsInQueue: 23
  };
  
  res.json(data);
});

router.get('/api/kpis/supervisor', authenticateToken, (req, res) => {
  const { period, siteId, activityId, teamId, supervisorId } = req.query;
  
  // Mock data pour Supervisor
  const data = {
    processingRate: 94.7,
    errorRate: 2.1,
    complaints: 3,
    teamQualityRate: 91.2,
    individualMetrics: [
      { agent: 'Agent Smith', performance: 96.5 },
      { agent: 'Agent Johnson', performance: 89.2 },
      { agent: 'Agent Williams', performance: 93.8 },
      { agent: 'Agent Brown', performance: 87.1 }
    ]
  };
  
  res.json(data);
});

// Mapping authentique des activités par site BPO
router.get('/api/mapping/activity-overview', (req, res) => {
  try {
    const { bu, secteur, operation } = req.query;
    
    const activityOverview = {
      sites: [
        {
          id: 1,
          name: "Palmier",
          activities: getActivitiesBySite("Palmier").slice(0, 5).map(a => a.operation),
          totalActivities: getActivitiesBySite("Palmier").length,
          primarySector: getSectorsBySite("Palmier")[0] || "Service client",
          jobcodes: getActivitiesBySite("Palmier").slice(0, 3).map(a => a.jobcode),
          sectors: getSectorsBySite("Palmier")
        },
        {
          id: 2, 
          name: "Marina",
          activities: getActivitiesBySite("Marina").slice(0, 5).map(a => a.operation),
          totalActivities: getActivitiesBySite("Marina").length,
          primarySector: getSectorsBySite("Marina")[0] || "Service client",
          jobcodes: getActivitiesBySite("Marina").slice(0, 3).map(a => a.jobcode),
          sectors: getSectorsBySite("Marina")
        },
        {
          id: 3,
          name: "Maarif", 
          activities: getActivitiesBySite("Maarif").slice(0, 5).map(a => a.operation),
          totalActivities: getActivitiesBySite("Maarif").length,
          primarySector: getSectorsBySite("Maarif")[0] || "Service client",
          jobcodes: getActivitiesBySite("Maarif").slice(0, 3).map(a => a.jobcode),
          sectors: getSectorsBySite("Maarif")
        },
        {
          id: 4,
          name: "Atlas",
          activities: getActivitiesBySite("Atlas").slice(0, 5).map(a => a.operation),
          totalActivities: getActivitiesBySite("Atlas").length,
          primarySector: getSectorsBySite("Atlas")[0] || "Service client",
          jobcodes: getActivitiesBySite("Atlas").slice(0, 3).map(a => a.jobcode),
          sectors: getSectorsBySite("Atlas")
        }
      ],
      totalJobcodes: AUTHENTIC_ACTIVITIES.length,
      authentic_mapping: true,
      lastUpdated: new Date().toISOString(),
      bus: ['PALMIER', 'MARINA', 'MEDINA', 'ATLAS'].map(buName => ({
        name: buName,
        jobcodes: getJobcodesByBU(buName),
        secteurs: getSectorsBySite(buName === 'MEDINA' ? 'Maarif' : buName.toLowerCase())
      }))
    };
    
    res.json(activityOverview);
  } catch (error) {
    console.error('Error loading authentic mapping:', error);
    res.status(500).json({ message: 'Failed to load activity mapping' });
  }
});

// Endpoint pour récupérer les activités authentiques par site
router.get('/api/activities/authentic/:siteId', (req, res) => {
  try {
    const { siteId } = req.params;
    const siteNames: Record<string, string> = {
      '1': 'Palmier',
      '2': 'Marina', 
      '3': 'Maarif',
      '4': 'Atlas'
    };
    
    const siteName = siteNames[siteId];
    if (!siteName) {
      return res.status(404).json({ message: 'Site not found' });
    }
    
    const activities = getActivitiesBySite(siteName);
    const activitiesWithDetails = activities.map((activity, index) => ({
      id: activity.jobcode,
      name: activity.operation,
      jobcode: activity.jobcode,
      sector: activity.secteur,
      type: activity.type_activite,
      description: activity.jobcode_lib,
      isActive: true,
      // Ajouter quelques métriques simulées pour l'affichage
      margin: 25 + (index % 10), // Varié entre 25-35%
      volume: 800 + (index * 50), // Volume varié
      headcount: {
        managers: 8 + (index % 5),
        agents: 45 + (index * 10)
      }
    }));
    
    res.json(activitiesWithDetails);
  } catch (error) {
    console.error('Error fetching authentic activities:', error);
    res.status(500).json({ message: 'Failed to fetch authentic activities' });
  }
});

router.get('/api/kpis/realistic-ceo', (req, res) => {
  const { period, siteId } = req.query;
  
  // Données CEO consolidées basées sur le mapping réel
  const globalData = {
    totalCA: Object.values(REALISTIC_KPIS_BY_BU).reduce((sum, bu) => sum + bu.finance.ca_mensuel, 0),
    averageMargin: Object.values(REALISTIC_KPIS_BY_BU).reduce((sum, bu) => sum + bu.finance.margin_rate, 0) / 4,
    totalHeadcount: Object.values(REALISTIC_KPIS_BY_BU).reduce((sum, bu) => sum + bu.rh.headcount, 0),
    averageSatisfaction: Object.values(REALISTIC_KPIS_BY_BU).reduce((sum, bu) => sum + bu.qualite.customer_satisfaction, 0) / 4
  };

  const data = {
    globalRevenue: globalData.totalCA,
    consolidatedMargin: Math.round(globalData.averageMargin * 10) / 10,
    totalHeadcount: globalData.totalHeadcount,
    averageSatisfaction: Math.round(globalData.averageSatisfaction * 10) / 10,
    topSites: Object.entries(REALISTIC_KPIS_BY_BU).map(([buName, buData]) => ({
      site: buName,
      performance: buData.production.value,
      revenue: buData.finance.ca_mensuel,
      margin: buData.finance.margin_rate,
      headcount: buData.rh.headcount,
      satisfaction: buData.qualite.customer_satisfaction,
      trend: buData.production.trend,
      managementRatio: {
        current: Math.round((buData.rh.headcount * 0.15) * 10) / 10, // Simulation 15% management
        lastYear: Math.round((buData.rh.headcount * 0.17) * 10) / 10,
        change: -2.0,
        trend: 'improving'
      }
    })),
    copcRadar: {
      Leadership: 85,
      Planning: 92,
      Management: 88,
      People: 90,
      Process: 86,
      Technology: 83,
      Environment: 91,
      ContinuousImprovement: 87
    },
    activeMappings: {
      totalJobcodes: MAPPING_ACTIVITE.filter(m => m.actif).length,
      totalOperations: Object.keys(KPIS_BY_OPERATION).length,
      busList: getBUSummary(),
      secteurs: ['Service client', 'Télévente', 'Service technique', 'Back Office', 'Rétention']
    }
  };
  
  res.json(data);
});

router.get('/api/kpis/realistic-director', authenticateToken, (req, res) => {
  const { period, siteId, activityId } = req.query;
  
  // Données Directeur enrichies avec le mapping réel
  const selectedBU = siteId ? Object.entries(REALISTIC_KPIS_BY_BU).find(([name]) => name.toLowerCase() === (siteId as string).toLowerCase())?.[1] : REALISTIC_KPIS_BY_BU.ATLAS;
  
  const data = {
    profitPerFte: selectedBU?.finance.ca_mensuel ? Math.round(selectedBU.finance.ca_mensuel / selectedBU.rh.headcount) : 8560,
    occupancy: selectedBU?.production.value || 87.3,
    absence: selectedBU?.rh.absenteeism || 4.2,
    marginByActivity: Object.entries(KPIS_BY_OPERATION)
      .filter(([opName, opData]) => !siteId || opData.bu.toLowerCase() === (siteId as string).toLowerCase())
      .map(([opName, opData]) => ({
        activity: opName,
        margin: Math.round(((opData as any).ca_genere || (opData as any).ca_facturable || 0) / (opData.volume_mensuel || 1000) * 100) / 100,
        volume: opData.volume_mensuel,
        target: opData.performance_score,
        secteur: opData.secteur,
        type_facturation: opData.type_facturation,
        jobcodes: opData.jobcodes,
        managementRatio: {
          current: Math.round((Math.random() * 5 + 10) * 10) / 10,
          lastYear: Math.round((Math.random() * 5 + 12) * 10) / 10,
          change: Math.round((Math.random() * 4 - 2) * 10) / 10,
          trend: Math.random() > 0.5 ? 'improving' : 'stable'
        },
        headcount: {
          managers: Math.ceil(opData.volume_mensuel / 1000 * 2),
          agents: Math.ceil(opData.volume_mensuel / 1000 * 15)
        },
        // Ajout des sous-activités pour SFR
        ...(opName.includes('SFR') && {
          subActivities: [
            {
              name: 'CQTE',
              kpis: {
                absence: { current: 5, target: 10, status: 'good' },
                cahVvHl: { current: 12, target: 10, status: 'warning' },
                pmLVal: { current: 7, target: null, status: 'neutral' },
                sphVvHl: { current: 0.10, target: 0.08, status: 'warning' },
                occupation: { current: 70, target: 65, status: 'good' },
                activation: { current: 87, target: 85, status: 'good' },
                churnMobile30j: { current: 30, target: 35, status: 'good' },
                issat: { current: 7.9, target: 7.3, status: 'good' },
                plm: { current: 30, target: 25, status: 'warning' },
                tauxInq: { current: 70, target: 60, status: 'warning' }
              }
            }
          ]
        })
      })),
    realMapping: {
      selectedBU: siteId || 'ATLAS',
      availableOperations: Object.entries(KPIS_BY_OPERATION)
        .filter(([_, opData]) => !siteId || opData.bu.toLowerCase() === (siteId as string).toLowerCase())
        .map(([opName]) => opName),
      totalJobcodes: getJobcodesByBU(siteId as string || 'ATLAS').length
    }
  };
  
  res.json(data);
});

export default router;