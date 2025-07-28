// Script pour peupler la base avec les KPIs étendus
import { db } from '../db.js';
import { extendedKpis, sites, programs } from '@shared/schema';
import { KPI_DEFINITIONS } from './kpi-definitions.js';

async function seedExtendedKpis() {
  console.log('🌱 Seeding Extended KPIs...');

  // Récupérer les sites existants
  const allSites = await db.select().from(sites);
  const allPrograms = await db.select().from(programs);

  if (allSites.length === 0 || allPrograms.length === 0) {
    console.log('❌ Sites ou programmes manquants. Veuillez d\'abord exécuter les autres scripts de seed.');
    return;
  }

  const today = new Date();
  const kpiRecords = [];

  // Générer des données pour les 30 derniers jours
  for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
    const date = new Date(today);
    date.setDate(date.getDate() - dayOffset);

    for (const site of allSites) {
      for (const program of allPrograms) {
        // Générer des KPIs financiers réalistes
        const financeKpis = {
          id: undefined,
          siteId: site.id,
          programId: program.id,
          date,
          category: 'finance' as const,
          
          // Valeurs financières basées sur le site (multiplicateurs)
          budget: generateFinanceValue(site.name, 'budget', dayOffset),
          chiffre_affaires: generateFinanceValue(site.name, 'ca', dayOffset),
          ca_budget_ratio: generateFinanceValue(site.name, 'ca_ratio', dayOffset),
          cm_budgete_pct: generateFinanceValue(site.name, 'cm_budget', dayOffset),
          cm_realise_pct: generateFinanceValue(site.name, 'cm_realise', dayOffset),
          ecart_cm: generateFinanceValue(site.name, 'ecart_cm', dayOffset),
          ca_heures_travaillees: generateFinanceValue(site.name, 'ca_heure', dayOffset),
          opex: generateFinanceValue(site.name, 'opex', dayOffset),
          
          // Autres KPIs par défaut null pour cette catégorie
          heures_travaillees: null,
          heures_credit_pct: null,
          taux_absence: null,
          taux_productivite: null,
          taux_dispo: null,
          etp_agent: null,
          etp_encadrement: null,
          ratio_encadrement: null,
          heures_assistance: null,
          heures_support: null,
          heures_improduction: null,
          pct_ass_sup_imp: null,
          etp_ass_sup: null,
          taux_productivite_hors_ass: null,
          ratio_encadrement_avec_ass: null,
          pct_encadr_cp: null,
          pct_encadr_cqf: null,
          pct_encadr_cq_cqf: null,
          conv_surplus_dispo: null,
          dmt: null,
          qs: null,
        };

        // Générer des KPIs RH réalistes
        const rhKpis = {
          id: undefined,
          siteId: site.id,
          programId: program.id,
          date,
          category: 'rh' as const,
          
          // KPIs RH
          heures_travaillees: generateRhValue(site.name, 'heures_travaillees', dayOffset),
          heures_credit_pct: generateRhValue(site.name, 'heures_credit_pct', dayOffset),
          taux_absence: generateRhValue(site.name, 'taux_absence', dayOffset),
          taux_productivite: generateRhValue(site.name, 'taux_productivite', dayOffset),
          taux_dispo: generateRhValue(site.name, 'taux_dispo', dayOffset),
          etp_agent: generateRhValue(site.name, 'etp_agent', dayOffset),
          etp_encadrement: generateRhValue(site.name, 'etp_encadrement', dayOffset),
          ratio_encadrement: generateRhValue(site.name, 'ratio_encadrement', dayOffset),
          heures_assistance: generateRhValue(site.name, 'heures_assistance', dayOffset),
          heures_support: generateRhValue(site.name, 'heures_support', dayOffset),
          heures_improduction: generateRhValue(site.name, 'heures_improduction', dayOffset),
          pct_ass_sup_imp: generateRhValue(site.name, 'pct_ass_sup_imp', dayOffset),
          etp_ass_sup: generateRhValue(site.name, 'etp_ass_sup', dayOffset),
          taux_productivite_hors_ass: generateRhValue(site.name, 'taux_productivite_hors_ass', dayOffset),
          ratio_encadrement_avec_ass: generateRhValue(site.name, 'ratio_encadrement_avec_ass', dayOffset),
          pct_encadr_cp: generateRhValue(site.name, 'pct_encadr_cp', dayOffset),
          pct_encadr_cqf: generateRhValue(site.name, 'pct_encadr_cqf', dayOffset),
          pct_encadr_cq_cqf: generateRhValue(site.name, 'pct_encadr_cq_cqf', dayOffset),
          
          // Autres KPIs par défaut null pour cette catégorie
          budget: null,
          chiffre_affaires: null,
          ca_budget_ratio: null,
          cm_budgete_pct: null,
          cm_realise_pct: null,
          ecart_cm: null,
          ca_heures_travaillees: null,
          opex: null,
          conv_surplus_dispo: null,
          dmt: null,
          qs: null,
        };

        // Générer des KPIs Production et Qualité
        const productionQualiteKpis = {
          id: undefined,
          siteId: site.id,
          programId: program.id,
          date,
          category: 'production' as const,
          
          // KPIs Production et Qualité
          conv_surplus_dispo: generateProductionValue(site.name, 'conv_surplus_dispo', dayOffset),
          dmt: generateProductionValue(site.name, 'dmt', dayOffset),
          qs: generateQualiteValue(site.name, 'qs', dayOffset),
          
          // Autres KPIs par défaut null
          budget: null,
          chiffre_affaires: null,
          ca_budget_ratio: null,
          cm_budgete_pct: null,
          cm_realise_pct: null,
          ecart_cm: null,
          ca_heures_travaillees: null,
          opex: null,
          heures_travaillees: null,
          heures_credit_pct: null,
          taux_absence: null,
          taux_productivite: null,
          taux_dispo: null,
          etp_agent: null,
          etp_encadrement: null,
          ratio_encadrement: null,
          heures_assistance: null,
          heures_support: null,
          heures_improduction: null,
          pct_ass_sup_imp: null,
          etp_ass_sup: null,
          taux_productivite_hors_ass: null,
          ratio_encadrement_avec_ass: null,
          pct_encadr_cp: null,
          pct_encadr_cqf: null,
          pct_encadr_cq_cqf: null,
        };

        kpiRecords.push(financeKpis, rhKpis, productionQualiteKpis);
      }
    }
  }

  // Insérer les données en batch
  console.log(`Insertion de ${kpiRecords.length} enregistrements KPI étendus...`);
  await db.insert(extendedKpis).values(kpiRecords);

  console.log('✅ Extended KPIs seeded successfully!');
}

// Fonctions de génération de données réalistes
function generateFinanceValue(siteName: string, type: string, dayOffset: number): string {
  const siteMultipliers = {
    'Palmier': 1.15,
    'Marina': 1.08,
    'Atlas': 0.92,
    'Maarif': 0.85
  };
  
  const multiplier = siteMultipliers[siteName as keyof typeof siteMultipliers] || 1.0;
  const variation = Math.sin(dayOffset * 0.1) * 0.05; // Variation cyclique
  
  const baseValues = {
    budget: 120000 * multiplier,
    ca: 118000 * multiplier * (1 + variation),
    ca_ratio: 98.5 * (1 + variation),
    cm_budget: 32.5,
    cm_realise: 31.8 * (1 + variation * 0.5),
    ecart_cm: -0.7 + variation,
    ca_heure: 26.1 * multiplier,
    opex: 85000 * multiplier
  };
  
  return (baseValues[type as keyof typeof baseValues] || 0).toFixed(2);
}

function generateRhValue(siteName: string, type: string, dayOffset: number): string {
  const siteMultipliers = {
    'Palmier': 1.05,
    'Marina': 1.02,
    'Atlas': 0.98,
    'Maarif': 0.95
  };
  
  const multiplier = siteMultipliers[siteName as keyof typeof siteMultipliers] || 1.0;
  const variation = Math.cos(dayOffset * 0.08) * 0.03;
  
  const baseValues = {
    heures_travaillees: 4520 * multiplier,
    heures_credit_pct: 8.5 + variation,
    taux_absence: 6.8 - variation,
    taux_productivite: 84.2 * (1 + variation),
    taux_dispo: 93.1 * (1 + variation * 0.5),
    etp_agent: 196 * multiplier,
    etp_encadrement: 28 * multiplier,
    ratio_encadrement: 12.5,
    heures_assistance: 150 * multiplier,
    heures_support: 120 * multiplier,
    heures_improduction: 45 * multiplier,
    pct_ass_sup_imp: 7.2 + variation,
    etp_ass_sup: 8.5 * multiplier,
    taux_productivite_hors_ass: 91.4 * (1 + variation),
    ratio_encadrement_avec_ass: 14.8,
    pct_encadr_cp: 15.2,
    pct_encadr_cqf: 12.8,
    pct_encadr_cq_cqf: 28.0
  };
  
  return (baseValues[type as keyof typeof baseValues] || 0).toFixed(2);
}

function generateProductionValue(siteName: string, type: string, dayOffset: number): string {
  const variation = Math.sin(dayOffset * 0.12) * 0.04;
  
  const baseValues = {
    conv_surplus_dispo: 15.6 * (1 + variation),
    dmt: 485.2 * (1 + variation * 0.3)
  };
  
  return (baseValues[type as keyof typeof baseValues] || 0).toFixed(2);
}

function generateQualiteValue(siteName: string, type: string, dayOffset: number): string {
  const variation = Math.cos(dayOffset * 0.15) * 0.02;
  
  const baseValues = {
    qs: 88.5 * (1 + variation)
  };
  
  return (baseValues[type as keyof typeof baseValues] || 0).toFixed(2);
}

// Exécuter le script si appelé directement
if (import.meta.url === `file://${process.argv[1]}`) {
  seedExtendedKpis().catch(console.error).finally(() => process.exit());
}

export { seedExtendedKpis };