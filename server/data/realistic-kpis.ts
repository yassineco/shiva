import { MAPPING_ACTIVITE, KPIS_BY_SECTEUR } from '../../shared/mapping-activite';

// Données KPIs réalistes basées sur le mapping d'activité
export const REALISTIC_KPIS_BY_BU = {
  'ATLAS': {
    // KPIs consolidés BU Atlas
    production: { value: 87.4, target: 90, trend: 'up', unit: '%' },
    finance: { 
      ca_mensuel: 1450000, 
      margin_rate: 28.2, 
      cost_per_contact: 3.45,
      target_ca: 1400000,
      trend: 'up'
    },
    rh: { 
      turnover: 12.3, 
      absenteeism: 4.8, 
      satisfaction: 4.1,
      headcount: 185,
      target_turnover: 15,
      trend: 'improving'
    },
    qualite: { 
      customer_satisfaction: 4.2, 
      quality_score: 89.5, 
      compliance: 94.2,
      target_satisfaction: 4.0,
      trend: 'stable'
    },
    // KPIs par secteur Atlas
    secteurs: {
      'Service client': {
        operations: ['BOUYGUES SC'],
        volume_mensuel: 28500,
        tmo_moyen: '00:04:12',
        satisfaction: 4.3,
        resolution_rate: 89.2,
        jobcodes_actifs: 3
      },
      'Télévente': {
        operations: ['SFR CQTE', 'SFR LEADS', 'SFR PARC'],
        ca_genere: 890000,
        conversion_rate: 11.8,
        contacts_mensuels: 12400,
        sph_vv_hl: 0.28,
        jobcodes_actifs: 6
      }
    }
  },
  'MARINA': {
    production: { value: 91.2, target: 90, trend: 'up', unit: '%' },
    finance: { 
      ca_mensuel: 1280000, 
      margin_rate: 31.5, 
      cost_per_contact: 2.98,
      target_ca: 1250000,
      trend: 'up'
    },
    rh: { 
      turnover: 9.7, 
      absenteeism: 3.2, 
      satisfaction: 4.4,
      headcount: 164,
      target_turnover: 15,
      trend: 'excellent'
    },
    qualite: { 
      customer_satisfaction: 4.5, 
      quality_score: 92.1, 
      compliance: 96.8,
      target_satisfaction: 4.0,
      trend: 'up'
    },
    secteurs: {
      'Télévente': {
        operations: ['ENGIE TLV AS'],
        ca_genere: 1150000,
        conversion_rate: 14.2,
        contacts_mensuels: 18500,
        sph_vv_hl: 0.35,
        jobcodes_actifs: 4
      },
      'Service client': {
        operations: ['ORANGE SC'],
        volume_mensuel: 22100,
        tmo_moyen: '00:03:45',
        satisfaction: 4.6,
        resolution_rate: 93.1,
        jobcodes_actifs: 2
      }
    }
  },
  'MEDINA': {
    production: { value: 84.6, target: 90, trend: 'stable', unit: '%' },
    finance: { 
      ca_mensuel: 950000, 
      margin_rate: 26.8, 
      cost_per_contact: 4.12,
      target_ca: 980000,
      trend: 'stable'
    },
    rh: { 
      turnover: 16.2, 
      absenteeism: 6.1, 
      satisfaction: 3.8,
      headcount: 118,
      target_turnover: 15,
      trend: 'attention'
    },
    qualite: { 
      customer_satisfaction: 3.9, 
      quality_score: 85.7, 
      compliance: 91.4,
      target_satisfaction: 4.0,
      trend: 'down'
    },
    secteurs: {
      'Rétention': {
        operations: ['FREE RET'],
        ca_preserve: 2400000,
        retention_rate: 76.8,
        churn_prevented: 340,
        save_rate: 68.5,
        jobcodes_actifs: 3
      },
      'Back Office': {
        operations: ['BACK OFFICE'],
        volume_traite: 15600,
        productivite: 94.2,
        taux_erreur: 2.8,
        sla_respect: 89.1,
        jobcodes_actifs: 2
      }
    }
  },
  'PALMIER': {
    production: { value: 89.1, target: 90, trend: 'up', unit: '%' },
    finance: { 
      ca_mensuel: 1320000, 
      margin_rate: 29.7, 
      cost_per_contact: 3.21,
      target_ca: 1300000,
      trend: 'up'
    },
    rh: { 
      turnover: 11.8, 
      absenteeism: 4.3, 
      satisfaction: 4.2,
      headcount: 142,
      target_turnover: 15,
      trend: 'good'
    },
    qualite: { 
      customer_satisfaction: 4.3, 
      quality_score: 91.2, 
      compliance: 95.1,
      target_satisfaction: 4.0,
      trend: 'up'
    },
    secteurs: {
      'Service client': {
        operations: ['ORANGE AC'],
        volume_mensuel: 31200,
        tmo_moyen: '00:03:58',
        satisfaction: 4.4,
        resolution_rate: 91.7,
        jobcodes_actifs: 4
      },
      'Service technique': {
        operations: ['SFR TECH'],
        incidents_resolus: 1840,
        temps_resolution: '01:45:30',
        satisfaction_tech: 4.1,
        taux_escalation: 8.2,
        jobcodes_actifs: 2
      }
    }
  }
};

// KPIs détaillés par opération
export const KPIS_BY_OPERATION = {
  'BOUYGUES SC': {
    bu: 'ATLAS',
    secteur: 'Service client',
    type_facturation: 'à l\'Acte',
    volume_mensuel: 28500,
    ca_facturable: 485250, // 28500 * 17€ moyenne
    metrics: {
      tmo_moyen: '00:04:12',
      satisfaction: 4.3,
      resolution_rate: 89.2,
      abandon_rate: 3.8,
      occupancy: 85.4,
      aht_seconds: 252
    },
    jobcodes: ['MAATLBTLCC1', 'MAATLBTLCC2'],
    target_volume: 30000,
    performance_score: 87.4
  },
  'SFR CQTE': {
    bu: 'ATLAS',
    secteur: 'Télévente',
    type_facturation: 'à l\'Acte',
    volume_mensuel: 4200,
    ca_genere: 294000,
    metrics: {
      conversion_rate: 12.5,
      sph_vv_hl: 0.10,
      activation_rate: 87.0,
      churn_30j: 30.0,
      issat: 7.9,
      plm_rate: 30.0
    },
    jobcodes: ['MAATLSFRCC2'],
    target_conversion: 15.0,
    performance_score: 85.2
  },
  'SFR LEADS': {
    bu: 'ATLAS',
    secteur: 'Télévente', 
    type_facturation: 'à l\'Acte',
    volume_mensuel: 5100,
    ca_genere: 382500,
    metrics: {
      conversion_rate: 14.1,
      sph_vv_hl: 0.34,
      activation_rate: 87.0,
      churn_30j: 30.0,
      issat: 7.9,
      plm_rate: 30.0
    },
    jobcodes: ['MAATLSFRCC3'],
    target_conversion: 16.0,
    performance_score: 88.1
  },
  'SFR PARC': {
    bu: 'ATLAS',
    secteur: 'Télévente',
    type_facturation: 'à l\'Acte', 
    volume_mensuel: 3100,
    ca_genere: 213500,
    metrics: {
      conversion_rate: 8.7,
      sph_vv_hl: null,
      activation_rate: 87.0,
      churn_30j: 30.0,
      issat: 7.9,
      plm_rate: 30.0
    },
    jobcodes: ['MAATLSFRCC5'],
    target_conversion: 10.0,
    performance_score: 82.3
  },
  'ENGIE TLV AS': {
    bu: 'MARINA',
    secteur: 'Télévente',
    type_facturation: 'à l\'Heure',
    volume_mensuel: 18500,
    ca_genere: 1150000,
    metrics: {
      conversion_rate: 14.2,
      contacts_hour: 8.5,
      quality_score: 92.1,
      satisfaction: 4.5,
      occupancy: 89.2,
      productivity: 94.6
    },
    jobcodes: ['MAMARENGSA1'],
    target_conversion: 15.0,
    performance_score: 91.2
  },
  'FREE RET': {
    bu: 'MEDINA',
    secteur: 'Rétention',
    type_facturation: 'à l\'Heure',
    volume_mensuel: 8400,
    ca_preserve: 2400000,
    metrics: {
      retention_rate: 76.8,
      save_rate: 68.5,
      upsell_rate: 23.4,
      satisfaction: 3.9,
      tmo_moyen: '00:08:45',
      success_rate: 71.2
    },
    jobcodes: ['MAMEDFRECC1'],
    target_retention: 80.0,
    performance_score: 84.6
  },
  'ORANGE AC': {
    bu: 'PALMIER',
    secteur: 'Service client',
    type_facturation: 'à l\'Acte',
    volume_mensuel: 31200,
    ca_facturable: 530400,
    metrics: {
      tmo_moyen: '00:03:58',
      satisfaction: 4.4,
      resolution_rate: 91.7,
      abandon_rate: 2.1,
      occupancy: 87.8,
      quality_score: 93.2
    },
    jobcodes: ['MAPALORGCC4'],
    target_volume: 32000,
    performance_score: 89.1
  }
};

// Génération de données temporelles réalistes
export const generateRealisticTimeSeries = (operation: string, kpi: string, days: number = 30) => {
  const operationData = KPIS_BY_OPERATION[operation as keyof typeof KPIS_BY_OPERATION];
  const baseValue = operationData?.metrics[kpi as keyof typeof operationData.metrics] || 0;
  const data = [];
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    // Variations réalistes selon le jour de la semaine
    const dayOfWeek = date.getDay();
    let variation = 1.0;
    
    // Weekend: baisse d'activité
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      variation = 0.7 + Math.random() * 0.2;
    }
    // Lundi/Vendredi: variations moyennes
    else if (dayOfWeek === 1 || dayOfWeek === 5) {
      variation = 0.85 + Math.random() * 0.3;
    }
    // Mardi-Jeudi: pic d'activité
    else {
      variation = 0.95 + Math.random() * 0.15;
    }
    
    // Tendance générale selon l'opération
    const trendFactor = operation.includes('SFR') ? 1.02 : 0.99; // SFR en croissance
    const value = baseValue * variation * Math.pow(trendFactor, i / 30);
    
    data.push({
      date: date.toISOString().split('T')[0],
      value: Math.round(value * 100) / 100,
      operation,
      kpi
    });
  }
  
  return data;
};