import { Router } from 'express';
import { z } from 'zod';

const router = Router();

// Schéma de validation pour les données n8n
const N8nKpiDataSchema = z.object({
  site_name: z.string(),
  activity_name: z.string(),
  date: z.string().transform(str => new Date(str)),
  period: z.string().default('daily'),
  
  // KPIs Finance
  budget: z.number().optional(),
  chiffre_affaires: z.number().optional(),
  marge_contributive: z.number().optional(),
  ca_par_heure: z.number().optional(),
  
  // KPIs RH
  heures_travaillees: z.number().optional(),
  taux_absence: z.number().optional(),
  taux_productivite: z.number().optional(),
  effectif_agents: z.number().optional(),
  effectif_encadrement: z.number().optional(),
  
  // KPIs Production
  aht: z.number().optional(),
  occupancy: z.number().optional(),
  qa_score: z.number().optional(),
  
  // KPIs Qualité
  satisfaction_client: z.number().optional(),
  conformite_processus: z.number().optional(),

  // Métadonnées
  source: z.string().default('n8n-googlesheets'),
  sheet_row: z.number().optional()
});

const N8nBatchDataSchema = z.object({
  workflow_id: z.string(),
  execution_id: z.string(),
  timestamp: z.string().transform(str => new Date(str)),
  data: z.array(N8nKpiDataSchema)
});

// Mapping des sites pour récupérer les UUIDs
const SITE_UUID_MAPPING: Record<string, string> = {
  'Palmier': '6e5b852e-696d-4f93-b381-ccced734964f',
  'Marina': 'fbc596f5-f11b-4445-b3ef-ac69bfe1a972',
  'Atlas': 'abd2ce03-126b-4e39-914c-d9d18d07ace3',
  'Maarif': 'be8d48b0-a7f0-4828-86a1-8b356e1702d8'
};

// API webhook pour recevoir les données depuis n8n
router.post('/webhook/working', async (req, res) => {
  try {
    console.log('📥 Données n8n reçues (version working):', JSON.stringify(req.body, null, 2));
    
    // Validation des données
    const validatedData = N8nBatchDataSchema.parse(req.body);
    
    let processedRecords = 0;
    const errors: string[] = [];
    const processedData: any[] = [];
    
    // Simulation du traitement pour chaque enregistrement
    for (const kpiData of validatedData.data) {
      try {
        console.log(`✅ Traitement: ${kpiData.site_name}/${kpiData.activity_name}`);
        
        // Récupération de l'UUID du site
        const siteUuid = SITE_UUID_MAPPING[kpiData.site_name];
        if (!siteUuid) {
          throw new Error(`Site non trouvé: ${kpiData.site_name}`);
        }
        
        // Formatage des données pour la base
        const processedKpiData = {
          site_uuid: siteUuid,
          site_name: kpiData.site_name,
          activity_name: kpiData.activity_name,
          date: kpiData.date,
          period: kpiData.period,
          
          // Finance (en EUR)
          budget: kpiData.budget,
          chiffre_affaires: kpiData.chiffre_affaires,
          marge_contributive: kpiData.marge_contributive,
          ca_par_heure: kpiData.ca_par_heure,
          
          // RH
          heures_travaillees: kpiData.heures_travaillees,
          taux_absence: kpiData.taux_absence,
          taux_productivite: kpiData.taux_productivite,
          effectif_agents: kpiData.effectif_agents,
          effectif_encadrement: kpiData.effectif_encadrement,
          
          // Production
          aht: kpiData.aht,
          occupancy: kpiData.occupancy,
          qa_score: kpiData.qa_score,
          
          // Qualité
          satisfaction_client: kpiData.satisfaction_client,
          conformite_processus: kpiData.conformite_processus,
          
          // Métadonnées
          source: kpiData.source,
          sheet_row: kpiData.sheet_row,
          processed_at: new Date().toISOString()
        };
        
        processedData.push(processedKpiData);
        processedRecords++;
        
        console.log(`✅ Données formatées pour ${kpiData.site_name}: OK`);
        
      } catch (error) {
        const errorMsg = `Erreur traitement ${kpiData.site_name}/${kpiData.activity_name}: ${error}`;
        console.error('❌', errorMsg);
        errors.push(errorMsg);
      }
    }
    
    console.log(`🎯 ${processedRecords} enregistrements traités sur ${validatedData.data.length}`);
    
    res.status(200).json({
      success: true,
      message: 'Données n8n traitées avec succès (version working)',
      statistics: {
        total_records: validatedData.data.length,
        processed_records: processedRecords,
        errors_count: errors.length
      },
      workflow_info: {
        workflow_id: validatedData.workflow_id,
        execution_id: validatedData.execution_id,
        timestamp: validatedData.timestamp
      },
      processed_data: processedData,
      errors: errors.length > 0 ? errors : undefined
    });
    
  } catch (error) {
    console.error('❌ Erreur validation n8n (working):', error);
    
    res.status(400).json({
      success: false,
      message: 'Erreur validation des données n8n (working)',
      error: error instanceof z.ZodError ? error.errors : String(error)
    });
  }
});

// API pour vérifier le statut
router.get('/status-working', (req, res) => {
  res.status(200).json({
    integration_status: 'active',
    version: 'working',
    webhook_endpoint: '/api/n8n-working/webhook/working',
    supported_sites: Object.keys(SITE_UUID_MAPPING),
    site_mapping: SITE_UUID_MAPPING,
    supported_kpis: {
      finance: ['budget', 'chiffre_affaires', 'marge_contributive', 'ca_par_heure'],
      rh: ['heures_travaillees', 'taux_absence', 'taux_productivite', 'effectif_agents', 'effectif_encadrement'],
      production: ['aht', 'occupancy', 'qa_score'],
      qualite: ['satisfaction_client', 'conformite_processus']
    }
  });
});

export default router;