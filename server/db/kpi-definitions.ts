// Définitions des KPIs avec explications complètes
export interface KpiDefinition {
  name: string;
  explanation: string;
  category: 'finance' | 'rh' | 'production' | 'qualite';
  unit?: string;
  formula?: string;
}

export const KPI_DEFINITIONS: KpiDefinition[] = [
  // KPIs Financiers
  {
    name: 'budget',
    explanation: 'Budget alloué pour la période',
    category: 'finance',
    unit: '€'
  },
  {
    name: 'chiffre_affaires',
    explanation: 'Chiffre d\'affaires réalisé',
    category: 'finance',
    unit: '€'
  },
  {
    name: 'ca_budget_ratio',
    explanation: 'Chiffre d\'affaire divisé par le budget',
    category: 'finance',
    unit: '%',
    formula: 'CA / Budget * 100'
  },
  {
    name: 'cm_budgete_pct',
    explanation: '% Contribution Marge budgetée',
    category: 'finance',
    unit: '%'
  },
  {
    name: 'cm_realise_pct',
    explanation: '% Contribution Marge réalisée',
    category: 'finance',
    unit: '%'
  },
  {
    name: 'ecart_cm',
    explanation: 'Écart en contribution marge (Réalisé - Budgeté)',
    category: 'finance',
    unit: '%',
    formula: 'CM Réalisé % - CM Budgeté %'
  },
  {
    name: 'ca_heures_travaillees',
    explanation: 'Chiffre d\'affaire divisé par les heures travaillées',
    category: 'finance',
    unit: '€/h',
    formula: 'CA / Heures Travaillées'
  },
  {
    name: 'opex',
    explanation: 'Dépenses opérationnelles (à clarifier)',
    category: 'finance',
    unit: '€'
  },

  // KPIs RH
  {
    name: 'heures_travaillees',
    explanation: 'Heures travaillées totales',
    category: 'rh',
    unit: 'h'
  },
  {
    name: 'heures_credit_pct',
    explanation: 'Pourcentage des heures de crédit par rapport aux heures travaillées',
    category: 'rh',
    unit: '%',
    formula: 'Heures Crédit / Heures Travaillées * 100'
  },
  {
    name: 'taux_absence',
    explanation: 'Taux d\'absence du personnel',
    category: 'rh',
    unit: '%'
  },
  {
    name: 'taux_productivite',
    explanation: 'Taux de productivité global',
    category: 'rh',
    unit: '%'
  },
  {
    name: 'taux_dispo',
    explanation: 'Taux où les téléconseilles sont prêts à prendre des appels mais il n\'y a pas d\'appel',
    category: 'rh',
    unit: '%'
  },
  {
    name: 'etp_agent',
    explanation: 'Équivalent Temps Plein - Agents',
    category: 'rh',
    unit: 'ETP'
  },
  {
    name: 'etp_encadrement',
    explanation: 'Équivalent Temps Plein - Encadrement',
    category: 'rh',
    unit: 'ETP'
  },
  {
    name: 'ratio_encadrement',
    explanation: 'Ratio d\'encadrement (Encadrement/Agents)',
    category: 'rh',
    unit: '%',
    formula: 'ETP Encadrement / ETP Agent * 100'
  },
  {
    name: 'heures_assistance',
    explanation: 'Heures d\'assistance technique',
    category: 'rh',
    unit: 'h'
  },
  {
    name: 'heures_support',
    explanation: 'Heures de support',
    category: 'rh',
    unit: 'h'
  },
  {
    name: 'heures_improduction',
    explanation: 'Heures où les CC sont improductifs suite à une panne ou indisponibilité SI',
    category: 'rh',
    unit: 'h'
  },
  {
    name: 'pct_ass_sup_imp',
    explanation: '% de l\'assistance + heures supplémentaires + heures superviseur',
    category: 'rh',
    unit: '%',
    formula: '(Assistance + Support + Improduction) / Heures Travaillées * 100'
  },
  {
    name: 'etp_ass_sup',
    explanation: 'ETP Assistance + Support',
    category: 'rh',
    unit: 'ETP'
  },
  {
    name: 'taux_productivite_hors_ass',
    explanation: 'Taux de productivité sans heures d\'assistance',
    category: 'rh',
    unit: '%'
  },
  {
    name: 'ratio_encadrement_avec_ass',
    explanation: 'Ratio d\'encadrement incluant l\'assistance',
    category: 'rh',
    unit: '%'
  },
  {
    name: 'pct_encadr_cp',
    explanation: '% Encadrement CP: (FTE CP*44 hrs/sem)/Heures Travaillées Hors FI',
    category: 'rh',
    unit: '%',
    formula: '(FTE CP * 44) / Heures Travaillées Hors FI * 100'
  },
  {
    name: 'pct_encadr_cqf',
    explanation: '% Encadrement CQF: (FTE CQF*44 hrs/sem)/Heures Travaillées Hors FI',
    category: 'rh',
    unit: '%',
    formula: '(FTE CQF * 44) / Heures Travaillées Hors FI * 100'
  },
  {
    name: 'pct_encadr_cq_cqf',
    explanation: '% Encadrement CQ+CQF combiné',
    category: 'rh',
    unit: '%'
  },

  // KPIs Production
  {
    name: 'conv_surplus_dispo',
    explanation: 'Conversion surplus disponibilité (à clarifier)',
    category: 'production',
    unit: '%'
  },
  {
    name: 'dmt',
    explanation: 'Durée Moyenne de Traitement des appels',
    category: 'production',
    unit: 'min'
  },

  // KPIs Qualité
  {
    name: 'qs',
    explanation: 'Qualité de Service des appels pris (contractuel)',
    category: 'qualite',
    unit: '%'
  }
];

// Mapping des catégories pour l'affichage
export const KPI_CATEGORIES = {
  finance: 'Finance',
  rh: 'Ressources Humaines',
  production: 'Production',
  qualite: 'Qualité'
} as const;

// Helper pour récupérer une définition de KPI
export function getKpiDefinition(name: string): KpiDefinition | undefined {
  return KPI_DEFINITIONS.find(kpi => kpi.name === name);
}

// Helper pour récupérer les KPIs par catégorie
export function getKpisByCategory(category: keyof typeof KPI_CATEGORIES): KpiDefinition[] {
  return KPI_DEFINITIONS.filter(kpi => kpi.category === category);
}