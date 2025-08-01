import { Request, Response } from 'express';
import { db } from '../db';
import { rawDataIngestion, activityColumnMapping } from '@shared/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

// Schema pour valider les données entrantes
const ingestDataSchema = z.object({
  source: z.string().default('n8n'),
  sourceId: z.string().optional(),
  activityType: z.string(), // telemarketing, service_client, etc.
  siteCode: z.string().optional(),
  dataDate: z.string().or(z.date()),
  rawData: z.array(z.record(z.any())), // Array d'objets avec toutes les colonnes
});

export async function ingestRealData(req: Request, res: Response) {
  try {
    console.log('[INGESTION] Début de l\'ingestion de données réelles via n8n');
    console.log('[INGESTION] Body reçu:', JSON.stringify(req.body, null, 2));

    const validatedData = ingestDataSchema.parse(req.body);
    
    const dataDate = typeof validatedData.dataDate === 'string' 
      ? new Date(validatedData.dataDate) 
      : validatedData.dataDate;

    // Insérer les données brutes
    const [insertedRecord] = await db
      .insert(rawDataIngestion)
      .values({
        source: validatedData.source,
        sourceId: validatedData.sourceId,
        activityType: validatedData.activityType,
        siteCode: validatedData.siteCode,
        dataDate: dataDate,
        rawData: validatedData.rawData,
        isProcessed: false,
      })
      .returning();

    console.log('[INGESTION] Données insérées avec succès:', {
      id: insertedRecord.id,
      activityType: insertedRecord.activityType,
      recordCount: validatedData.rawData.length,
      dataDate: insertedRecord.dataDate
    });

    // Traitement immédiat basique (optionnel)
    await processRawData(insertedRecord.id, validatedData);

    res.json({
      success: true,
      message: 'Données ingérées avec succès',
      recordId: insertedRecord.id,
      recordCount: validatedData.rawData.length,
      activityType: validatedData.activityType,
      processedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('[INGESTION] Erreur lors de l\'ingestion:', error);
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Erreur inconnue',
      details: error
    });
  }
}

// Fonction pour traiter les données selon le type d'activité
async function processRawData(recordId: number, data: z.infer<typeof ingestDataSchema>) {
  try {
    console.log(`[PROCESSING] Traitement des données pour l'activité: ${data.activityType}`);
    
    // Ici vous pourrez ajouter la logique spécifique par type d'activité
    // Pour l'instant, on marque juste comme traité
    await db
      .update(rawDataIngestion)
      .set({
        isProcessed: true,
        processedAt: new Date(),
      })
      .where(eq(rawDataIngestion.id, recordId));

    console.log(`[PROCESSING] Données traitées avec succès pour le record ${recordId}`);
    
  } catch (error) {
    console.error('[PROCESSING] Erreur lors du traitement:', error);
    await db
      .update(rawDataIngestion)
      .set({
        processingErrors: error instanceof Error ? error.message : 'Erreur de traitement',
      })
      .where(eq(rawDataIngestion.id, recordId));
  }
}