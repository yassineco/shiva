// Mapping authentique des activités par site BPO
// Source: Fichier mapping fourni par l'utilisateur

export interface ActivityMapping {
  jobcode: string;
  jobcode_lib: string;
  operation: string;
  bu: string;
  secteur: string;
  type_activite: string;
}

export const AUTHENTIC_ACTIVITIES: ActivityMapping[] = [
  // ATLAS
  { jobcode: "MAATLALOOT1", jobcode_lib: "ALLO_INSPECTION", operation: "ALLO_INSPECTION", bu: "ATLAS", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAATLBTLCC1", jobcode_lib: "BOUYGUES TELECOM SC", operation: "BOUYGUES SC", bu: "ATLAS", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAATLBTLCC2", jobcode_lib: "BOUYGUES TELECOM DAD", operation: "BOUYGUES DAD", bu: "ATLAS", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAATLBTLCC3", jobcode_lib: "BOUYGUES TELECOM ENT", operation: "BOUYGUES ATE", bu: "ATLAS", secteur: "Service technique", type_activite: "Entrant" },
  { jobcode: "MAATLBTLCC4", jobcode_lib: "BOUYGUES TELECOM FTTH", operation: "BOUYGUES FTTH", bu: "ATLAS", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAATLBTLCC5", jobcode_lib: "BOUYGUES TELECOM RET", operation: "BOUYGUES RET", bu: "ATLAS", secteur: "Rétention", type_activite: "Entrant" },
  { jobcode: "MAATLBTLOT1", jobcode_lib: "BOUYGUES TELECOM DIGITAL", operation: "BOUYGUES DG", bu: "ATLAS", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAATLBTLSA1", jobcode_lib: "BOUYGUES TELECOM TLV", operation: "BOUYGUES TLV", bu: "ATLAS", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAATLBTLSA2", jobcode_lib: "BOUYGUES TELECOM TLV FDALA", operation: "BOUYGUES TLV FDALA", bu: "ATLAS", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAATLDARCC1", jobcode_lib: "DARTY", operation: "DARTY", bu: "ATLAS", secteur: "Service technique", type_activite: "Entrant" },
  { jobcode: "MAATLDTACC2", jobcode_lib: "DIRECT ASSURANCE", operation: "DIRECT ASSURANCE", bu: "ATLAS", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAATLENIBO1", jobcode_lib: "ENI B2B", operation: "ENI B2B", bu: "ATLAS", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAATLENICC2", jobcode_lib: "ENI BO", operation: "ENI BO", bu: "ATLAS", secteur: "Back Office", type_activite: "Entrant" },
  { jobcode: "MAATLENICC4", jobcode_lib: "ENI ACTIVATION B2B", operation: "ENI ACTIVATION B2B", bu: "ATLAS", secteur: "Back Office", type_activite: "Entrant" },
  { jobcode: "MAATLENICC5", jobcode_lib: "ENI SC", operation: "ENI SC", bu: "ATLAS", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAATLENICC6", jobcode_lib: "ENI Facturation B2B", operation: "ENI FACTURATION B2B", bu: "ATLAS", secteur: "Back Office", type_activite: "Sortant" },
  { jobcode: "MAATLENISA1", jobcode_lib: "ENI TLV", operation: "ENI TLV", bu: "ATLAS", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAATLENISA2", jobcode_lib: "ENI SOHO", operation: "ENI SOHO", bu: "ATLAS", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAATLFNCCC1", jobcode_lib: "FNAC AT Maroc", operation: "FNAC", bu: "ATLAS", secteur: "Service technique", type_activite: "Entrant" },
  { jobcode: "MAATLM6MCC1", jobcode_lib: "M6 Téléshoping", operation: "HSS", bu: "ATLAS", secteur: "Télévente", type_activite: "Entrant" },
  { jobcode: "MAATLPMRCC1", jobcode_lib: "RAKUTEN", operation: "RAKUTEN", bu: "ATLAS", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAATLTESOT1", jobcode_lib: "TECHSTYLE", operation: "TECHSTYLE", bu: "ATLAS", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAATLTF1CC1", jobcode_lib: "TF1 FO", operation: "THS", bu: "ATLAS", secteur: "Télévente", type_activite: "Entrant" },
  { jobcode: "MAATLCANCC1", jobcode_lib: "CANAL+ SC", operation: "CANAL SC", bu: "ATLAS", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAATLCANSA1", jobcode_lib: "CANAL+_AS_IMPAYES", operation: "CANAL AS IMP", bu: "ATLAS", secteur: "Service client", type_activite: "Sortant" },
  { jobcode: "MAATLFRESA1", jobcode_lib: "FREE TELEVENTE", operation: "FREE TLV", bu: "ATLAS", secteur: "Télévente", type_activite: "Sortant" },

  // MARINA
  { jobcode: "MAMARBTLSA1", jobcode_lib: "BOUYTEL_TLV", operation: "BOUYGUES TLV MAR", bu: "MARINA", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAMARDANCC1", jobcode_lib: "DANONE", operation: "DANONE", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARENGCC1", jobcode_lib: "ENGIE SC", operation: "ENGIE SC", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARENGSA1", jobcode_lib: "ENGIE TLV", operation: "ENGIE TLV AS", bu: "MARINA", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAMARSFRSA11", jobcode_lib: "SFR DV", operation: "SFR DV", bu: "MARINA", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAMARUBRCC1", jobcode_lib: "UBER Data Entry", operation: "UBER", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARUBRCC2", jobcode_lib: "UBER France Rides", operation: "UBER", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARUBRCC3", jobcode_lib: "UBER GCC Rides", operation: "UBER", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARUBRCC4", jobcode_lib: "UBER Core Support Live", operation: "UBER", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARUBRCC5", jobcode_lib: "UBER Multilobs", operation: "UBER", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARUBRCC6", jobcode_lib: "UBER Core Support Non Live", operation: "UBER", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARUBRCC7", jobcode_lib: "UBER NorthAm", operation: "UBER", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARUBROT1", jobcode_lib: "UBER Driver Inbound", operation: "UBER", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARUBROT2", jobcode_lib: "UBER Document", operation: "UBER", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARUBROT3", jobcode_lib: "UBER Beyond Support Live", operation: "UBER", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARENGCC2", jobcode_lib: "Engie Home Service", operation: "EHS", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARPMIOT1", jobcode_lib: "Philip Morris International", operation: "PMI", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMARCANSA1", jobcode_lib: "CANAL+MD", operation: "CANAL MD", bu: "MARINA", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAMARCANSA2", jobcode_lib: "CANAL+ RET", operation: "CANAL RET", bu: "MARINA", secteur: "Rétention", type_activite: "Sortant" },
  { jobcode: "MAMARTESCC1", jobcode_lib: "TECHSTYLE", operation: "TECHSTYLE", bu: "MARINA", secteur: "Service client", type_activite: "Entrant" },

  // MEDINA
  { jobcode: "MAMEDBMRCC1", jobcode_lib: "BEAUMANOIR", operation: "BEAUMANOIR", bu: "MEDINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMEDFRECC1", jobcode_lib: "FREE EVEREST", operation: "FREE RET", bu: "MEDINA", secteur: "Rétention", type_activite: "Entrant" },
  { jobcode: "MAMEDFRECC2", jobcode_lib: "FREE ACF", operation: "FREE ACF", bu: "MEDINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMEDFREOT1", jobcode_lib: "FREE_RESIL_WEB", operation: "FREE RESIL WEB", bu: "MEDINA", secteur: "Rétention", type_activite: "Sortant" },
  { jobcode: "MAMEDFRESA1", jobcode_lib: "FREE TELEVENTE", operation: "FREE TLV", bu: "MEDINA", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAMEDLARSA1", jobcode_lib: "LA REDOUTE", operation: "LA REDOUTE", bu: "MEDINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMEDMCLOT1", jobcode_lib: "COLLECTIONS", operation: "COLLECTIONS", bu: "MEDINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAATLIBECC2", jobcode_lib: "IBERDROLA FDALA", operation: "IBERDROLA", bu: "MEDINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMEDFRESA2", jobcode_lib: "FREE ACF_ONLY", operation: "FREE ACF", bu: "MEDINA", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAMEDFRECC6", jobcode_lib: "FREE EVEREST", operation: "FREE RET", bu: "MEDINA", secteur: "Rétention", type_activite: "Sortant" },
  { jobcode: "MAMEDFRESA5", jobcode_lib: "FREE TELEVENTE", operation: "FREE TLV", bu: "MEDINA", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAMEDBMRCC3", jobcode_lib: "SARENZA RECOUVEMENT", operation: "SARENZA RECOUVEMENT", bu: "MEDINA", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAMEDBMRCC2", jobcode_lib: "SARENZA", operation: "SARENZA", bu: "MEDINA", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAMEDBMRCC4", jobcode_lib: "Assistance magasins Beaumanoir", operation: "ASSISTANCE MAGASINS BEAUMANOIR", bu: "MEDINA", secteur: "Service client", type_activite: "Entrant" },

  // PALMIER
  { jobcode: "MAPALCTSCC1", jobcode_lib: "COMUTITRES", operation: "COMUTITRES", bu: "PALMIER", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAPALDENBO1", jobcode_lib: "DIRECT ENERGIE", operation: "TOTAL ENERGIE", bu: "PALMIER", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAPALLAPCC1", jobcode_lib: "La Poste Mobile SC", operation: "LPM SC", bu: "PALMIER", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAPALLAPCC17", jobcode_lib: "La Poste Mobile TLV AS", operation: "LPM VAD AS", bu: "PALMIER", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAPALLAPCC18", jobcode_lib: "La Poste Mobile  RTA MB", operation: "LPM SC", bu: "PALMIER", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAPALLAPSA1", jobcode_lib: "La Poste Mobile TLV AE", operation: "LPM VAD AE", bu: "PALMIER", secteur: "Télévente", type_activite: "Entrant" },
  { jobcode: "MAPALORGCC4", jobcode_lib: "ORANGE CONVERGENT Service Client", operation: "ORANGE AC", bu: "PALMIER", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAPALORGCC5", jobcode_lib: "ORANGE TLV", operation: "ORANGE RCP", bu: "PALMIER", secteur: "Télévente", type_activite: "Sortant" },
  { jobcode: "MAPALORGCC8", jobcode_lib: "ORANGE HLB", operation: "ORANGE HLB", bu: "PALMIER", secteur: "Service technique", type_activite: "Entrant" },
  { jobcode: "MAPALORGSA1", jobcode_lib: "ORANGE AT", operation: "ORANGE ATH", bu: "PALMIER", secteur: "Service technique", type_activite: "Entrant" },
  { jobcode: "MAPALORGTS8", jobcode_lib: "ORANGE HLD", operation: "ORANGE HLD", bu: "PALMIER", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAPALPVCCC1", jobcode_lib: "PVCP", operation: "PVCP", bu: "PALMIER", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAPALRSSCC1", jobcode_lib: "RS & CONCIERGERIE", operation: "RS & CONCIERGERIE", bu: "PALMIER", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAPALLAPCC2", jobcode_lib: "LPM HL", operation: "LPM HL", bu: "PALMIER", secteur: "Service client", type_activite: "Entrant" },
  { jobcode: "MAPALVOOSA1", jobcode_lib: "VOO_AT", operation: "VOO_AT", bu: "PALMIER", secteur: "Service client", type_activite: "Entrant" }
];

// Fonction helper pour obtenir les activités par site
export function getActivitiesBySite(siteName: string): ActivityMapping[] {
  const siteMap: Record<string, string> = {
    'Palmier': 'PALMIER',
    'Marina': 'MARINA', 
    'Maarif': 'MEDINA',
    'Medina': 'MEDINA',
    'Atlas': 'ATLAS'
  };
  
  const buName = siteMap[siteName];
  if (!buName) return [];
  
  return AUTHENTIC_ACTIVITIES.filter(activity => activity.bu === buName);
}

// Fonction helper pour obtenir les secteurs d'activité par site
export function getSectorsBySite(siteName: string): string[] {
  const activities = getActivitiesBySite(siteName);
  const secteurSet = new Set<string>();
  activities.forEach(a => {
    if (a.secteur) {
      secteurSet.add(a.secteur);
    }
  });
  return Array.from(secteurSet);
}

// Mapping site ID vers nom pour compatibilité
export const SITE_ID_TO_NAME: Record<number, string> = {
  1: 'Palmier',
  2: 'Marina', 
  3: 'Maarif',
  4: 'Atlas'
};

export const SITE_NAME_TO_ID: Record<string, number> = {
  'Palmier': 1,
  'Marina': 2,
  'Maarif': 3,
  'Atlas': 4
};