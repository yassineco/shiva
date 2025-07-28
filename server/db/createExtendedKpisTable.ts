// Script pour créer la table extended_kpis directement
import { db } from '../db.js';

async function createExtendedKpisTable() {
  console.log('🔧 Création de la table extended_kpis...');

  try {
    // Créer la table extended_kpis avec SQL direct
    await db.execute(`
      CREATE TABLE IF NOT EXISTS extended_kpis (
        id SERIAL PRIMARY KEY,
        site_id INTEGER,
        program_id INTEGER,
        date TIMESTAMP NOT NULL,
        category VARCHAR CHECK (category IN ('finance', 'production', 'rh', 'qualite', 'televente')),
        
        -- KPIs Financiers
        budget DECIMAL(12,2),
        chiffre_affaires DECIMAL(12,2),
        ca_budget_ratio DECIMAL(5,2),
        cm_budgete_pct DECIMAL(5,2),
        cm_realise_pct DECIMAL(5,2),
        ecart_cm DECIMAL(5,2),
        ca_heures_travaillees DECIMAL(8,2),
        opex DECIMAL(12,2),
        
        -- KPIs RH
        heures_travaillees DECIMAL(8,2),
        heures_credit_pct DECIMAL(5,2),
        taux_absence DECIMAL(5,2),
        taux_productivite DECIMAL(5,2),
        taux_dispo DECIMAL(5,2),
        etp_agent DECIMAL(6,2),
        etp_encadrement DECIMAL(6,2),
        ratio_encadrement DECIMAL(5,2),
        heures_assistance DECIMAL(8,2),
        heures_support DECIMAL(8,2),
        heures_improduction DECIMAL(8,2),
        pct_ass_sup_imp DECIMAL(5,2),
        etp_ass_sup DECIMAL(6,2),
        taux_productivite_hors_ass DECIMAL(5,2),
        ratio_encadrement_avec_ass DECIMAL(5,2),
        pct_encadr_cp DECIMAL(5,2),
        pct_encadr_cqf DECIMAL(5,2),
        pct_encadr_cq_cqf DECIMAL(5,2),
        
        -- KPIs Production
        conv_surplus_dispo DECIMAL(5,2),
        dmt DECIMAL(6,2),
        
        -- KPIs Qualité
        qs DECIMAL(5,2),
        
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    console.log('✅ Table extended_kpis créée avec succès !');

    // Vérifier que la table existe
    const result = await db.execute(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_name = 'extended_kpis'
    `);
    
    console.log('🔍 Vérification de la table:', result.rows[0]);

  } catch (error) {
    console.error('❌ Erreur lors de la création de la table:', error);
    throw error;
  }
}

// Exécuter le script si appelé directement
if (import.meta.url === `file://${process.argv[1]}`) {
  createExtendedKpisTable().catch(console.error).finally(() => process.exit());
}

export { createExtendedKpisTable };