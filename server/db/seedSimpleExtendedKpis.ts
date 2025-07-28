// Script simplifié pour peupler extended_kpis avec des données simulées
import { db } from '../db.js';

async function seedSimpleExtendedKpis() {
  console.log('🌱 Seeding Simple Extended KPIs...');

  try {
    // Générer des données pour les 7 derniers jours
    const records = [];
    const today = new Date();
    
    // Sites et programmes fictifs basés sur notre structure
    const sites = [1, 2, 3, 4]; // Palmier, Marina, Maarif, Atlas
    const programs = [1, 2]; // Programmes existants

    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const date = new Date(today);
      date.setDate(date.getDate() - dayOffset);

      for (const siteId of sites) {
        for (const programId of programs) {
          // KPIs Financiers
          records.push({
            site_id: siteId,
            program_id: programId,
            date,
            category: 'finance',
            budget: (120000 + Math.random() * 20000).toFixed(2),
            chiffre_affaires: (115000 + Math.random() * 15000).toFixed(2),
            ca_budget_ratio: (95 + Math.random() * 10).toFixed(2),
            cm_budgete_pct: (32 + Math.random() * 3).toFixed(2),
            cm_realise_pct: (31 + Math.random() * 4).toFixed(2),
            ecart_cm: (-2 + Math.random() * 4).toFixed(2),
            ca_heures_travaillees: (25 + Math.random() * 5).toFixed(2),
            opex: (85000 + Math.random() * 10000).toFixed(2)
          });

          // KPIs RH
          records.push({
            site_id: siteId,
            program_id: programId,
            date,
            category: 'rh',
            heures_travaillees: (4200 + Math.random() * 500).toFixed(2),
            heures_credit_pct: (8 + Math.random() * 2).toFixed(2),
            taux_absence: (6 + Math.random() * 2).toFixed(2),
            taux_productivite: (82 + Math.random() * 8).toFixed(2),
            taux_dispo: (90 + Math.random() * 8).toFixed(2),
            etp_agent: (180 + Math.random() * 40).toFixed(2),
            etp_encadrement: (25 + Math.random() * 8).toFixed(2),
            ratio_encadrement: (12 + Math.random() * 3).toFixed(2),
            heures_assistance: (140 + Math.random() * 30).toFixed(2),
            heures_support: (110 + Math.random() * 25).toFixed(2),
            heures_improduction: (40 + Math.random() * 15).toFixed(2),
            pct_ass_sup_imp: (6.5 + Math.random() * 2).toFixed(2),
            etp_ass_sup: (8 + Math.random() * 2).toFixed(2),
            taux_productivite_hors_ass: (88 + Math.random() * 6).toFixed(2),
            ratio_encadrement_avec_ass: (14 + Math.random() * 2).toFixed(2),
            pct_encadr_cp: (14.5 + Math.random() * 2).toFixed(2),
            pct_encadr_cqf: (12.2 + Math.random() * 2).toFixed(2),
            pct_encadr_cq_cqf: (26.7 + Math.random() * 3).toFixed(2)
          });

          // KPIs Production et Qualité
          records.push({
            site_id: siteId,
            program_id: programId,
            date,
            category: 'production',
            conv_surplus_dispo: (15 + Math.random() * 3).toFixed(2),
            dmt: (480 + Math.random() * 40).toFixed(2),
            qs: (87 + Math.random() * 8).toFixed(2)
          });
        }
      }
    }

    // Insérer les données
    console.log(`Insertion de ${records.length} enregistrements...`);
    
    for (const record of records) {
      const columns = Object.keys(record).join(', ');
      const values = Object.values(record).map(v => 
        v === null ? 'NULL' : 
        typeof v === 'string' && !isNaN(parseFloat(v)) ? v :
        typeof v === 'object' ? `'${v.toISOString()}'` :
        `'${v}'`
      ).join(', ');
      
      await db.execute(`
        INSERT INTO extended_kpis (${columns}) 
        VALUES (${values})
      `);
    }

    console.log('✅ Extended KPIs seeded successfully!');

    // Vérifier les données
    const count = await db.execute('SELECT COUNT(*) as count FROM extended_kpis');
    console.log(`📊 Total d'enregistrements: ${count.rows[0].count}`);

  } catch (error) {
    console.error('❌ Erreur lors du seeding:', error);
    throw error;
  }
}

// Exécuter le script si appelé directement
if (import.meta.url === `file://${process.argv[1]}`) {
  seedSimpleExtendedKpis().catch(console.error).finally(() => process.exit());
}

export { seedSimpleExtendedKpis };