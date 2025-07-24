import { Router } from 'express';

const router = Router();

// KPIs spécifiques par site avec calculs réalistes
const SITE_KPI_DATA = {
  'Palmier': {
    completudeBudget: 95.2,
    caRealise: 15200000,
    budget: 16000000,
    ratioEncadrement: 12.5,
    ratioEncadrementN1: 14.2,
    ratioEncadrementChange: -1.7,
    effectifManagers: 28,
    effectifAgents: 196,
    performance: 95.2,
    trend: 'up' as const,
    // KPIs étendus calculés
    extendedKpis: {
      budget: 1600000,
      revenue: 1520000,
      ca_vs_budget: 0.95,
      cm_budgeted: 28.5,
      cm_realized: 29.2,
      cm_gap: 0.7,
      ca_per_hour: 285,
      hours_worked: 5330,
      credit_hours: 180,
      absenteeism_rate: 5.8,
      productivity_rate: 87.5,
      availability_rate: 94.2
    }
  },
  'Marina': {
    completudeBudget: 102.3,
    caRealise: 12800000,
    budget: 12500000,
    ratioEncadrement: 11.8,
    ratioEncadrementN1: 13.1,
    ratioEncadrementChange: -1.3,
    effectifManagers: 22,
    effectifAgents: 164,
    performance: 102.3,
    trend: 'up' as const,
    extendedKpis: {
      budget: 1250000,
      revenue: 1280000,
      ca_vs_budget: 1.024,
      cm_budgeted: 26.8,
      cm_realized: 31.5,
      cm_gap: 4.7,
      ca_per_hour: 295,
      hours_worked: 4340,
      credit_hours: 165,
      absenteeism_rate: 4.2,
      productivity_rate: 91.8,
      availability_rate: 95.8
    }
  },
  'Atlas': {
    completudeBudget: 89.1,
    caRealise: 12100000,
    budget: 13580000,
    ratioEncadrement: 13.2,
    ratioEncadrementN1: 12.8,
    ratioEncadrementChange: 0.4,
    effectifManagers: 18,
    effectifAgents: 118,
    performance: 89.1,
    trend: 'stable' as const,
    extendedKpis: {
      budget: 1358000,
      revenue: 1210000,
      ca_vs_budget: 0.891,
      cm_budgeted: 30.2,
      cm_realized: 27.8,
      cm_gap: -2.4,
      ca_per_hour: 265,
      hours_worked: 4565,
      credit_hours: 195,
      absenteeism_rate: 7.1,
      productivity_rate: 82.3,
      availability_rate: 92.9
    }
  },
  'Maarif': {
    completudeBudget: 87.3,
    caRealise: 4700000,
    budget: 5385000,
    ratioEncadrement: 15.1,
    ratioEncadrementN1: 16.3,
    ratioEncadrementChange: -1.2,
    effectifManagers: 12,
    effectifAgents: 67,
    performance: 87.3,
    trend: 'up' as const,
    extendedKpis: {
      budget: 538500,
      revenue: 470000,
      ca_vs_budget: 0.873,
      cm_budgeted: 25.5,
      cm_realized: 24.1,
      cm_gap: -1.4,
      ca_per_hour: 245,
      hours_worked: 1918,
      credit_hours: 145,
      absenteeism_rate: 8.9,
      productivity_rate: 78.6,
      availability_rate: 91.1
    }
  }
};

// Endpoint pour récupérer les KPIs détaillés d'un site spécifique
router.get('/site/:siteName/kpis', async (req, res) => {
  try {
    const { siteName } = req.params;
    
    const siteData = SITE_KPI_DATA[siteName as keyof typeof SITE_KPI_DATA];
    
    if (!siteData) {
      return res.status(404).json({
        success: false,
        message: `Site ${siteName} not found`,
        availableSites: Object.keys(SITE_KPI_DATA)
      });
    }

    // Calculer le budget restant
    const budgetRestant = siteData.budget - siteData.caRealise;
    const budgetRestantPercent = (budgetRestant / siteData.budget) * 100;

    // Réponse avec toutes les métriques du site
    const response = {
      siteName,
      basicKpis: {
        completudeBudget: siteData.completudeBudget,
        caRealise: siteData.caRealise,
        budget: siteData.budget,
        budgetRestant,
        budgetRestantPercent,
        ratioEncadrement: siteData.ratioEncadrement,
        ratioEncadrementN1: siteData.ratioEncadrementN1,
        ratioEncadrementChange: siteData.ratioEncadrementChange,
        effectifManagers: siteData.effectifManagers,
        effectifAgents: siteData.effectifAgents,
        performance: siteData.performance,
        trend: siteData.trend
      },
      extendedKpis: Object.entries(siteData.extendedKpis).map(([name, value]) => {
        // Mapping des libellés et unités
        const kpiMeta = {
          budget: { label: 'Budget', unit: 'MAD', domain: 'Finance' },
          revenue: { label: 'Chiffres d\'Affaires', unit: 'MAD', domain: 'Finance' },
          ca_vs_budget: { label: 'CA / Budget', unit: 'ratio', domain: 'Finance' },
          cm_budgeted: { label: '% CM Budgeté', unit: '%', domain: 'Finance' },
          cm_realized: { label: '% CM Réalisé', unit: '%', domain: 'Finance' },
          cm_gap: { label: 'Écart % CM', unit: '%', domain: 'Finance' },
          ca_per_hour: { label: 'CA / Heures', unit: 'MAD', domain: 'Finance' },
          hours_worked: { label: 'Heures Travaillées', unit: 'hours', domain: 'RH' },
          credit_hours: { label: 'Heures Crédit', unit: 'hours', domain: 'RH' },
          absenteeism_rate: { label: 'Taux Absence', unit: '%', domain: 'RH' },
          productivity_rate: { label: 'Productivité', unit: '%', domain: 'RH' },
          availability_rate: { label: 'Disponibilité', unit: '%', domain: 'RH' }
        };

        const meta = kpiMeta[name as keyof typeof kpiMeta];
        
        return {
          name,
          label: meta?.label || name,
          value: typeof value === 'number' ? value : 0,
          unit: meta?.unit || '',
          domain: meta?.domain || 'General'
        };
      }),
      metadata: {
        lastUpdated: new Date().toISOString(),
        dataSource: 'mock',
        totalKpis: Object.keys(siteData.extendedKpis).length
      }
    };

    res.json({
      success: true,
      data: response
    });

  } catch (error) {
    console.error('Error fetching site KPIs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch site KPIs',
      error: error.message
    });
  }
});

// Endpoint pour récupérer la comparaison entre sites
router.get('/sites/comparison', async (req, res) => {
  try {
    const { metrics = 'completudeBudget,ratioEncadrement,performance' } = req.query;
    const requestedMetrics = (metrics as string).split(',');

    const comparison = Object.entries(SITE_KPI_DATA).map(([siteName, data]) => {
      const siteComparison: any = { siteName };
      
      requestedMetrics.forEach(metric => {
        if (data[metric as keyof typeof data] !== undefined) {
          siteComparison[metric] = data[metric as keyof typeof data];
        }
      });

      return siteComparison;
    });

    res.json({
      success: true,
      data: {
        comparison,
        metrics: requestedMetrics,
        totalSites: comparison.length
      }
    });

  } catch (error) {
    console.error('Error fetching sites comparison:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sites comparison',
      error: error.message
    });
  }
});

export default router;