import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db';
import { kpiData as kpiDataTable, sites, programs } from '@shared/schema';
import { eq, and } from 'drizzle-orm';

const router = Router();

// Schema de validation pour les données KPI depuis n8n/Google Sheets
const N8nKpiDataSchema = z.object({
  // Métadonnées
  site_name: z.string(),
  activity_name: z.string(),
  date: z.string().transform(str => new Date(str)),
  period: z.enum(['daily', 'weekly', 'monthly', 'quarterly']),
  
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
  
  // Métadonnées optionnelles
  source: z.string().default('n8n-googlesheets'),
  workflow_id: z.string().optional(),
  sheet_row: z.number().optional()
});

const N8nBatchDataSchema = z.object({
  workflow_id: z.string(),
  execution_id: z.string(),
  timestamp: z.string().transform(str => new Date(str)),
  data: z.array(N8nKpiDataSchema)
});

// API webhook pour recevoir les données depuis n8n
router.post('/webhook/kpi-data', async (req, res) => {
  try {
    console.log('📥 Données reçues depuis n8n:', JSON.stringify(req.body, null, 2));
    
    // Validation des données
    const validatedData = N8nBatchDataSchema.parse(req.body);
    
    let processedRecords = 0;
    let errors: string[] = [];
    
    // Traitement de chaque enregistrement KPI
    for (const kpiData of validatedData.data) {
      try {
        console.log(`🔍 Traitement: ${kpiData.site_name}/${kpiData.activity_name}`);
        
        // 1. Rechercher ou créer le site
        let site = await db.select().from(sites).where(eq(sites.name, kpiData.site_name)).limit(1);
        console.log(`📍 Site trouvé:`, site.length > 0 ? `ID ${site[0].id}` : 'Non trouvé');
        
        if (site.length === 0) {
          // Créer le site s'il n'existe pas
          console.log(`➕ Création du site: ${kpiData.site_name}`);
          const newSite = await db.insert(sites).values({
            name: kpiData.site_name,
            buCode: `BU_${kpiData.site_name.toUpperCase()}`,
            country: 'Maroc'
          }).returning();
          site = newSite;
          console.log(`✅ Site créé avec ID: ${site[0]?.id}`);
        }
        
        // 2. Rechercher ou créer le programme/activité
        let program = await db.select().from(programs).where(
          eq(programs.name, kpiData.activity_name)
        ).limit(1);
        console.log(`🎯 Programme trouvé:`, program.length > 0 ? `ID ${program[0].id}` : 'Non trouvé');
        
        if (program.length === 0) {
          // Créer le programme si il n'existe pas
          console.log(`➕ Création du programme: ${kpiData.activity_name}`);
          const newProgram = await db.insert(programs).values({
            name: kpiData.activity_name,
            description: `Programme créé depuis n8n - ${kpiData.activity_name}`,
            isActive: true
          }).returning();
          program = newProgram;
          console.log(`✅ Programme créé avec ID: ${program[0]?.id}`);
        }
        
        // 3. Insérer les données KPI pour chaque métrique
        const kpiRecords = [];
        
        // Traiter chaque KPI individuellement selon le nouveau schéma
        const kpiMappings = [
          { field: 'budget', category: 'finance', unit: 'EUR' },
          { field: 'chiffre_affaires', category: 'finance', unit: 'EUR' },
          { field: 'marge_contributive', category: 'finance', unit: '%' },
          { field: 'ca_par_heure', category: 'finance', unit: 'EUR/h' },
          { field: 'heures_travaillees', category: 'rh', unit: 'hours' },
          { field: 'taux_absence', category: 'rh', unit: '%' },
          { field: 'taux_productivite', category: 'rh', unit: '%' },
          { field: 'effectif_agents', category: 'rh', unit: 'count' },
          { field: 'effectif_encadrement', category: 'rh', unit: 'count' },
          { field: 'aht', category: 'production', unit: 'seconds' },
          { field: 'occupancy', category: 'production', unit: '%' },
          { field: 'qa_score', category: 'production', unit: '%' },
          { field: 'satisfaction_client', category: 'qualite', unit: 'score' },
          { field: 'conformite_processus', category: 'qualite', unit: '%' }
        ];
        
        for (const mapping of kpiMappings) {
          const value = kpiData[mapping.field as keyof typeof kpiData];
          if (value !== undefined && value !== null) {
            const kpiRecord = {
              siteId: site[0]?.id,
              programId: program[0]?.id,
              date: new Date(kpiData.date),
              category: mapping.category as any,
              kpiName: mapping.field,
              value: String(value),
              unit: mapping.unit
            };
            kpiRecords.push(kpiRecord);
          }
        }
        
        if (kpiRecords.length > 0) {
          console.log(`💾 Insertion de ${kpiRecords.length} enregistrements KPI`);
          await db.insert(kpiDataTable).values(kpiRecords);
        }
        processedRecords++;
        
      } catch (recordError) {
        const errorMsg = `Erreur traitement enregistrement ${kpiData.site_name}/${kpiData.activity_name}: ${recordError}`;
        console.error('❌', errorMsg);
        errors.push(errorMsg);
      }
    }
    
    console.log(`✅ ${processedRecords} enregistrements traités avec succès`);
    
    res.status(200).json({
      success: true,
      message: `Données traitées avec succès`,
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
    console.error('❌ Erreur traitement webhook n8n:', error);
    
    res.status(400).json({
      success: false,
      message: 'Erreur validation ou traitement des données',
      error: error instanceof Error ? error.message : 'Erreur inconnue',
      details: error instanceof z.ZodError ? error.errors : undefined
    });
  }
});

// API pour vérifier le statut de l'intégration n8n
router.get('/status', async (req, res) => {
  try {
    // Statistiques des données reçues depuis n8n
    const n8nRecords = await db.select().from(kpiDataTable).where(eq(kpiDataTable.kpiName, 'n8n-import')); // Marqueur pour identifier les données n8n
    
    const stats = {
      total_n8n_records: n8nRecords.length,
      last_update: n8nRecords.length > 0 ? Math.max(...n8nRecords.map(r => r.date.getTime())) : null,
      sites_count: Array.from(new Set(n8nRecords.map(r => r.siteId))).length,
      programs_count: Array.from(new Set(n8nRecords.map(r => r.programId))).length
    };
    
    res.status(200).json({
      integration_status: 'active',
      webhook_endpoint: '/api/n8n/webhook/kpi-data',
      statistics: stats,
      supported_formats: {
        periods: ['daily', 'weekly', 'monthly', 'quarterly'],
        kpi_domains: ['finance', 'rh', 'production', 'qualite']
      }
    });
    
  } catch (error) {
    console.error('❌ Erreur statut intégration n8n:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur récupération statut',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

// API pour récupérer les dernières données n8n
router.get('/recent-data', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    
    const recentRecords = await db.select()
      .from(kpiDataTable)
      .where(eq(kpiDataTable.kpiName, 'n8n-import'))
      .limit(limit);
    
    res.status(200).json({
      success: true,
      data: recentRecords,
      total: recentRecords.length
    });
    
  } catch (error) {
    console.error('❌ Erreur récupération données n8n:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur récupération données',
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

export default router;