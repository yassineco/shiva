import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';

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
router.get('/api/activities', authenticateToken, (req, res) => {
  const { siteId } = req.query;
  
  let filteredActivities = activities.filter(a => a.isActive);
  
  if (siteId) {
    filteredActivities = filteredActivities.filter(a => a.siteId === parseInt(siteId as string));
  }
  
  res.json(filteredActivities);
});

// Routes pour les équipes
router.get('/api/teams', authenticateToken, (req, res) => {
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
router.get('/api/supervisors', authenticateToken, (req, res) => {
  const { teamId } = req.query;
  
  let filteredSupervisors = supervisors.filter(s => s.isActive);
  
  if (teamId) {
    filteredSupervisors = filteredSupervisors.filter(s => s.teamId === parseInt(teamId as string));
  }
  
  res.json(filteredSupervisors);
});

// Routes pour les KPIs par rôle
router.get('/api/kpis/ceo', authenticateToken, (req, res) => {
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

router.get('/api/kpis/director', authenticateToken, (req, res) => {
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

export default router;