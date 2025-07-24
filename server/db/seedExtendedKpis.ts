import { db } from "../db";
import { sites, kpiData as kpiRecords } from "@shared/schema";
import { nanoid } from "nanoid";

// Import correct table from the actual schema
const activities = sites; // Using sites as placeholder since activities doesn't exist in current schema

// Mapping des nouveaux KPIs avec leurs libellés et métadonnées
export const EXTENDED_KPI_MAPPING = {
  // Finance étendus
  budget: { label: "Budget", domain: "Finance", unit: "MAD", type: "value" },
  revenue: { label: "Chiffres d'Affaires", domain: "Finance", unit: "MAD", type: "value" },
  ca_vs_budget: { label: "CA / Budget", domain: "Finance", unit: "%", type: "ratio" },
  cm_budgeted: { label: "% CM Budgeté", domain: "Finance", unit: "%", type: "percentage" },
  cm_realized: { label: "% CM Réalisé", domain: "Finance", unit: "%", type: "percentage" },
  cm_gap: { label: "Écart % CM", domain: "Finance", unit: "%", type: "delta" },
  ca_per_hour: { label: "CA / Heures Travaillées", domain: "Finance", unit: "MAD", type: "ratio" },
  
  // RH étendus
  hours_worked: { label: "Heures Travaillées", domain: "RH", unit: "Heures", type: "value" },
  credit_hours: { label: "Dont Heures de Crédit", domain: "RH", unit: "Heures", type: "value" },
  absenteeism_rate: { label: "Taux d'Absence", domain: "RH", unit: "%", type: "percentage" },
  productivity_rate: { label: "Taux de Productivité", domain: "RH", unit: "%", type: "percentage" },
  availability_rate: { label: "Taux de Dispo", domain: "RH", unit: "%", type: "percentage" }
} as const;

// Fonctions de génération de valeurs réalistes par type de KPI
function generateKpiValue(kpiName: keyof typeof EXTENDED_KPI_MAPPING, siteIndex: number, dayOffset: number): number {
  const baseVariation = Math.sin((dayOffset / 30) * Math.PI * 2) * 0.1; // Variation saisonnière
  const randomVariation = (Math.random() - 0.5) * 0.15; // Variation aléatoire ±7.5%
  
  const ranges = {
    budget: { min: 500000, max: 2000000, trend: 0 },
    revenue: { min: 400000, max: 1800000, trend: baseVariation },
    ca_vs_budget: { min: 0.8, max: 1.2, trend: baseVariation * 0.5 },
    cm_budgeted: { min: 25, max: 40, trend: 0 },
    cm_realized: { min: 20, max: 45, trend: baseVariation },
    cm_gap: { min: -10, max: 10, trend: baseVariation },
    ca_per_hour: { min: 150, max: 400, trend: baseVariation * 0.8 },
    hours_worked: { min: 1200, max: 2400, trend: baseVariation * 0.3 },
    credit_hours: { min: 100, max: 300, trend: randomVariation },
    absenteeism_rate: { min: 3, max: 12, trend: -baseVariation },
    productivity_rate: { min: 65, max: 95, trend: baseVariation * 0.6 },
    availability_rate: { min: 80, max: 98, trend: baseVariation * 0.4 }
  };

  const range = ranges[kpiName];
  const siteMultiplier = 1 + (siteIndex * 0.1); // Sites différents ont des performances différentes
  
  let baseValue = range.min + Math.random() * (range.max - range.min);
  baseValue *= (1 + range.trend + randomVariation) * siteMultiplier;
  
  return Math.max(range.min, Math.min(range.max, Number(baseValue.toFixed(2))));
}

// Fonction pour calculer les KPIs dérivés
function calculateDerivedKpis(kpiValues: Record<string, number>): Record<string, number> {
  const derived = { ...kpiValues };
  
  // CA / Budget ratio
  if (derived.revenue && derived.budget) {
    derived.ca_vs_budget = Number((derived.revenue / derived.budget).toFixed(3));
  }
  
  // Écart CM = CM réalisé - CM budgeté
  if (derived.cm_realized && derived.cm_budgeted) {
    derived.cm_gap = Number((derived.cm_realized - derived.cm_budgeted).toFixed(2));
  }
  
  // CA par heure = Revenue / Heures travaillées
  if (derived.revenue && derived.hours_worked) {
    derived.ca_per_hour = Number((derived.revenue / derived.hours_worked).toFixed(2));
  }
  
  return derived;
}

export async function generateExtendedKpiRecords(siteIds: string[], activityIds: string[]): Promise<any[]> {
  const kpiData: any[] = [];
  const kpiNames = Object.keys(EXTENDED_KPI_MAPPING) as (keyof typeof EXTENDED_KPI_MAPPING)[];
  
  console.log(`📊 Generating extended KPI data for ${siteIds.length} sites, ${activityIds.length} activities...`);
  
  // Générer 30 jours de données
  for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
    const date = new Date();
    date.setDate(date.getDate() - dayOffset);
    
    for (let siteIndex = 0; siteIndex < siteIds.length; siteIndex++) {
      const siteId = siteIds[siteIndex];
      
      // Prendre quelques activités par site pour ne pas surcharger
      const siteBatchSize = Math.min(3, activityIds.length);
      const siteActivities = activityIds.slice(0, siteBatchSize);
      
      for (const activityId of siteActivities) {
        // Générer valeurs de base pour tous les KPIs
        const rawKpiValues: Record<string, number> = {};
        
        for (const kpiName of kpiNames) {
          rawKpiValues[kpiName] = generateKpiValue(kpiName, siteIndex, dayOffset);
        }
        
        // Calculer les KPIs dérivés
        const calculatedKpis = calculateDerivedKpis(rawKpiValues);
        
        // Créer les enregistrements pour chaque KPI
        for (const [kpiName, value] of Object.entries(calculatedKpis)) {
          const kpiMeta = EXTENDED_KPI_MAPPING[kpiName as keyof typeof EXTENDED_KPI_MAPPING];
          
          kpiData.push({
            id: nanoid(),
            siteId,
            activityId,
            domain: kpiMeta.domain,
            name: kpiName,
            value: value,
            unit: kpiMeta.unit,
            date: date.toISOString(),
            isCritical: Math.random() < 0.05, // 5% de KPIs critiques
            createdAt: new Date().toISOString()
          });
        }
      }
    }
  }
  
  console.log(`✅ Generated ${kpiData.length} extended KPI records`);
  return kpiData;
}

// Script de seeding des KPIs étendus
export async function seedExtendedKpis() {
  try {
    console.log('🚀 Starting extended KPI seeding...');
    
    // Récupérer les sites et activités existants
    const allSites = await db.select().from(sites);
    const allActivities = await db.select().from(activities).limit(10); // Limiter pour les tests
    
    if (allSites.length === 0 || allActivities.length === 0) {
      throw new Error('No sites or activities found. Please run main seed first.');
    }
    
    const siteIds = allSites.map(site => site.id);
    const activityIds = allActivities.map(activity => activity.id);
    
    console.log(`📍 Found ${siteIds.length} sites and ${activityIds.length} activities`);
    
    // Générer les données KPI étendues
    const extendedKpiData = await generateExtendedKpiRecords(siteIds, activityIds);
    
    // Insérer par chunks
    const chunkSize = 500;
    let totalInserted = 0;
    
    for (let i = 0; i < extendedKpiData.length; i += chunkSize) {
      const chunk = extendedKpiData.slice(i, i + chunkSize);
      await db.insert(kpiRecords).values(chunk);
      totalInserted += chunk.length;
      console.log(`📈 Inserted ${totalInserted}/${extendedKpiData.length} extended KPI records...`);
    }
    
    console.log('🎉 Extended KPI seeding completed successfully!');
    console.log(`📊 Summary: ${totalInserted} records added across ${siteIds.length} sites`);
    
    return { 
      insertedRecords: totalInserted, 
      sites: siteIds.length, 
      activities: activityIds.length 
    };
    
  } catch (error) {
    console.error('❌ Extended KPI seeding failed:', error);
    throw error;
  }
}

// Run seeding if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedExtendedKpis()
    .then(result => {
      console.log('Extended KPI seeding result:', result);
      process.exit(0);
    })
    .catch(error => {
      console.error('Extended KPI seeding error:', error);
      process.exit(1);
    });
}