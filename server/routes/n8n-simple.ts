import { Router } from 'express';
import { z } from 'zod';

const router = Router();

// Schéma de validation simplifié pour les données n8n
const N8nKpiSchema = z.object({
  site_name: z.string(),
  activity_name: z.string(),
  date: z.string(),
  budget: z.number().optional(),
  chiffre_affaires: z.number().optional(),
  marge_contributive: z.number().optional(),
  ca_par_heure: z.number().optional(),
  heures_travaillees: z.number().optional(),
  taux_absence: z.number().optional(),
  taux_productivite: z.number().optional(),
  effectif_agents: z.number().optional(),
  effectif_encadrement: z.number().optional(),
  aht: z.number().optional(),
  occupancy: z.number().optional(),
  qa_score: z.number().optional(),
  satisfaction_client: z.number().optional(),
  conformite_processus: z.number().optional()
});

const N8nBatchSchema = z.object({
  workflow_id: z.string(),
  execution_id: z.string(),
  timestamp: z.string(),
  data: z.array(N8nKpiSchema)
});

// Endpoint simplifié pour recevoir les données n8n
router.post('/webhook/simple', async (req, res) => {
  try {
    console.log('📥 Données n8n simplifiées reçues:', JSON.stringify(req.body, null, 2));
    
    // Validation des données
    const validatedData = N8nBatchSchema.parse(req.body);
    
    let processedRecords = 0;
    const errors: string[] = [];
    
    // Simulation du traitement (pour test)
    for (const kpiData of validatedData.data) {
      try {
        console.log(`✅ Traitement simulé pour: ${kpiData.site_name}/${kpiData.activity_name}`);
        
        // Ici on peut ajouter la logique de sauvegarde en base
        // Pour l'instant, on simule juste le succès
        processedRecords++;
        
      } catch (error) {
        const errorMsg = `Erreur traitement ${kpiData.site_name}: ${error}`;
        console.error('❌', errorMsg);
        errors.push(errorMsg);
      }
    }
    
    console.log(`🎯 ${processedRecords} enregistrements traités sur ${validatedData.data.length}`);
    
    res.status(200).json({
      success: true,
      message: 'Données n8n traitées avec succès (mode test)',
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
      errors: errors.length > 0 ? errors : undefined
    });
    
  } catch (error) {
    console.error('❌ Erreur validation n8n:', error);
    
    res.status(400).json({
      success: false,
      message: 'Erreur validation des données n8n',
      error: error instanceof z.ZodError ? error.errors : String(error)
    });
  }
});

// Endpoint pour vérifier la connectivité
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'API n8n simplifiée opérationnelle',
    timestamp: new Date().toISOString(),
    endpoints: [
      'POST /api/n8n-simple/webhook/simple',
      'GET /api/n8n-simple/health'
    ]
  });
});

export default router;