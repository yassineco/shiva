// Mapping d'activité réel - Structure organisationnelle
export interface JobcodeMapping {
  jobcode: string;
  jobcode_lib: string;
  operation: string;
  bu: string;
  secteur: string;
  type_activite: string;
  type_facturation: string;
  actif: boolean;
}

export const MAPPING_ACTIVITE: JobcodeMapping[] = [
  {
    jobcode: "MAATLBTLCC1",
    jobcode_lib: "BOUYGUES TELECOM SC",
    operation: "BOUYGUES SC",
    bu: "ATLAS",
    secteur: "Service client",
    type_activite: "Entrant",
    type_facturation: "à l'Acte",
    actif: true
  },
  {
    jobcode: "MAMARENGSA1",
    jobcode_lib: "ENGIE TLV",
    operation: "ENGIE TLV AS",
    bu: "MARINA",
    secteur: "Télévente",
    type_activite: "Sortant",
    type_facturation: "à l'Heure",
    actif: true
  },
  {
    jobcode: "MAMEDFRECC1",
    jobcode_lib: "FREE EVEREST",
    operation: "FREE RET",
    bu: "MEDINA",
    secteur: "Rétention",
    type_activite: "Entrant",
    type_facturation: "à l'Heure",
    actif: true
  },
  {
    jobcode: "MAPALORGCC4",
    jobcode_lib: "ORANGE CONVERGENT Service Client",
    operation: "ORANGE AC",
    bu: "PALMIER",
    secteur: "Service client",
    type_activite: "Entrant",
    type_facturation: "à l'Acte",
    actif: true
  },
  {
    jobcode: "MAATLSFRCC2",
    jobcode_lib: "SFR CQTE",
    operation: "SFR CQTE",
    bu: "ATLAS",
    secteur: "Télévente",
    type_activite: "Sortant",
    type_facturation: "à l'Acte",
    actif: true
  },
  {
    jobcode: "MAATLSFRCC3",
    jobcode_lib: "SFR LEADS",
    operation: "SFR LEADS",
    bu: "ATLAS",
    secteur: "Télévente",
    type_activite: "Sortant",
    type_facturation: "à l'Acte",
    actif: true
  },
  {
    jobcode: "MAATLSFRCC5",
    jobcode_lib: "SFR PARC",
    operation: "SFR PARC",
    bu: "ATLAS",
    secteur: "Télévente",
    type_activite: "Sortant",
    type_facturation: "à l'Acte",
    actif: true
  },
  {
    jobcode: "MAMARORGCC1",
    jobcode_lib: "ORANGE MARINA SC",
    operation: "ORANGE SC",
    bu: "MARINA",
    secteur: "Service client",
    type_activite: "Entrant",
    type_facturation: "à l'Acte",
    actif: true
  },
  {
    jobcode: "MAPALSFRTC1",
    jobcode_lib: "SFR TECH PALMIER",
    operation: "SFR TECH",
    bu: "PALMIER",
    secteur: "Service technique",
    type_activite: "Entrant",
    type_facturation: "à l'Heure",
    actif: true
  },
  {
    jobcode: "MAMEDBOFC01",
    jobcode_lib: "BACK OFFICE MEDINA",
    operation: "BACK OFFICE",
    bu: "MEDINA",
    secteur: "Back Office",
    type_activite: "Interne",
    type_facturation: "à l'Heure",
    actif: true
  }
];

export const HIERARCHY_CONFIG = {
  CEO: {
    view_type: "executive_summary",
    kpis_visibles: ["Production", "Finance", "RH", "Qualité"],
    drill_down: ["ATLAS", "MARINA", "MEDINA", "PALMIER"],
    consolidation: "automatic"
  },
  DIRECTEUR_BU: {
    access_pattern: "bu_specific",
    available_bus: ["ATLAS", "MARINA", "MEDINA", "PALMIER"],
    kpis_contextuels: true,
    drill_down_by_secteur: true
  },
  RESPONSABLE_ACTIVITE: {
    access_pattern: "secteur_specific",
    secteurs_mapping: ["Service client", "Télévente", "Service technique", "Back Office", "Rétention"],
    operations_visibles: true,
    kpis_operationnels: true
  },
  ROP: {
    access_pattern: "operation_specific",
    operations_disponibles: ["BOUYGUES SC", "ENGIE TLV AS", "FREE RET", "ORANGE AC", "SFR CQTE", "SFR LEADS", "SFR PARC"],
    jobcodes_associes: true,
    metriques_detaillees: true
  },
  SUPERVISEUR: {
    access_pattern: "jobcode_specific",
    granularite_maximale: true,
    acces_individuel_jobcode: true,
    facturation_details: true
  }
};

// KPIs par secteur avec mapping réel
export const KPIS_BY_SECTEUR = {
  "Service client": [
    "Temps_Reponse_Moyen", "Taux_Resolution_Premier_Contact",
    "Satisfaction_Client", "Volume_Appels_Traites", "AHT", "Occupancy"
  ],
  "Télévente": [
    "Taux_Conversion", "CA_Genere", "Nombre_Prospects_Contactes",
    "Temps_Moyen_Appel", "SPH_VV_HL", "Activation", "Churn_Mobile_30j"
  ],
  "Service technique": [
    "Taux_Resolution_Technique", "Temps_Intervention",
    "Satisfaction_Technique", "Incidents_Resolus", "TRS", "Escalation_Rate"
  ],
  "Back Office": [
    "Productivite_Traitement", "Qualite_Donnees",
    "Temps_Traitement_Dossier", "Taux_Erreur", "Volume_Traite", "SLA_Respect"
  ],
  "Rétention": [
    "Taux_Retention_Client", "Churn_Rate",
    "Satisfaction_Retention", "CA_Preserve", "Save_Rate", "Upsell_Rate"
  ]
};

// Fonctions utilitaires pour le mapping
export const getJobcodesByBU = (bu: string): JobcodeMapping[] => {
  return MAPPING_ACTIVITE.filter(item => item.bu === bu && item.actif);
};

export const getOperationsBySecteur = (secteur: string): string[] => {
  const operations = new Set<string>();
  MAPPING_ACTIVITE
    .filter(item => item.secteur === secteur && item.actif)
    .forEach(item => operations.add(item.operation));
  return Array.from(operations);
};

export const getBUSummary = (): string[] => {
  const bus = new Set<string>();
  MAPPING_ACTIVITE.forEach(item => bus.add(item.bu));
  return Array.from(bus);
};

export const getSecteursByBU = (bu: string): string[] => {
  const secteurs = new Set<string>();
  MAPPING_ACTIVITE
    .filter(item => item.bu === bu && item.actif)
    .forEach(item => secteurs.add(item.secteur));
  return Array.from(secteurs);
};

export const getJobcodesByOperation = (operation: string): JobcodeMapping[] => {
  return MAPPING_ACTIVITE.filter(item => item.operation === operation && item.actif);
};