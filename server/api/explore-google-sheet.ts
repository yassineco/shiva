import express from 'express';
import { google } from 'googleapis';
import { Pool } from 'pg';
import { z } from 'zod';

const router = express.Router();

// Configuration de la base PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Schéma de validation pour la requête
const ExploreSheetSchema = z.object({
  spreadsheetId: z.string().min(1, "L'ID du spreadsheet est requis"),
  accessToken: z.string().min(1, "Le token d'accès est requis")
});

// Fonction de nettoyage des noms SQL pour éviter les injections
function sanitizeSQLName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/^[0-9]/, '_$&')
    .substring(0, 63); // Limite PostgreSQL pour les noms
}

// Fonction pour inférer le type de données
function inferDataType(value: string): string {
  if (!value || value.trim() === '') return 'TEXT';
  
  // Test pour les nombres
  if (!isNaN(Number(value)) && value.trim() !== '') {
    if (value.includes('.')) return 'FLOAT';
    return 'INTEGER';
  }
  
  // Test pour les dates (formats courants)
  const datePatterns = [
    /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
    /^\d{2}\/\d{2}\/\d{4}$/, // DD/MM/YYYY
    /^\d{2}-\d{2}-\d{4}$/, // DD-MM-YYYY
  ];
  
  if (datePatterns.some(pattern => pattern.test(value.trim()))) {
    return 'DATE';
  }
  
  // Test pour les timestamps
  if (value.includes('T') && value.includes(':')) {
    return 'TIMESTAMP';
  }
  
  return 'TEXT';
}

// Fonction pour analyser les colonnes d'une feuille
async function analyzeSheetColumns(sheets: any, spreadsheetId: string, sheetName: string) {
  try {
    const range = `${sheetName}!A1:Z100`;
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const rows = response.data.values || [];
    if (rows.length === 0) return [];

    const headers = rows[0] || [];
    const columns = [];

    for (let i = 0; i < headers.length; i++) {
      const header = headers[i];
      if (!header || header.trim() === '') continue;

      const columnName = sanitizeSQLName(header);
      let inferredType = 'TEXT';

      // Analyser quelques valeurs pour inférer le type
      const sampleValues = rows.slice(1, 6).map((row: any[]) => row[i]).filter((val: any) => val && val.trim() !== '');
      
      if (sampleValues.length > 0) {
        const types = sampleValues.map(inferDataType);
        const typeCount = types.reduce((acc: Record<string, number>, type: string) => {
          acc[type] = (acc[type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);
        
        // Prendre le type le plus fréquent
        inferredType = Object.entries(typeCount).sort((a: [string, number], b: [string, number]) => b[1] - a[1])[0][0];
      }

      columns.push({
        originalName: header,
        sqlName: columnName,
        dataType: inferredType
      });
    }

    return columns;
  } catch (error) {
    console.error(`Erreur lors de l'analyse de la feuille ${sheetName}:`, error);
    return [];
  }
}

// Fonction pour vérifier si une table existe
async function tableExists(tableName: string): Promise<boolean> {
  try {
    const result = await pool.query(
      `SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = $1
      )`,
      [tableName]
    );
    return result.rows[0].exists;
  } catch (error) {
    console.error(`Erreur lors de la vérification de la table ${tableName}:`, error);
    return false;
  }
}

// Fonction pour obtenir les colonnes existantes d'une table
async function getExistingColumns(tableName: string): Promise<Record<string, string>> {
  try {
    const result = await pool.query(
      `SELECT column_name, data_type 
       FROM information_schema.columns 
       WHERE table_schema = 'public' 
       AND table_name = $1`,
      [tableName]
    );
    
    const columns: Record<string, string> = {};
    result.rows.forEach(row => {
      columns[row.column_name] = row.data_type.toUpperCase();
    });
    
    return columns;
  } catch (error) {
    console.error(`Erreur lors de la récupération des colonnes de ${tableName}:`, error);
    return {};
  }
}

// Fonction pour créer une nouvelle table
async function createTable(tableName: string, columns: any[]): Promise<void> {
  const columnDefinitions = columns.map(col => 
    `${col.sqlName} ${col.dataType}`
  ).join(', ');
  
  const createTableSQL = `
    CREATE TABLE ${tableName} (
      id SERIAL PRIMARY KEY,
      ${columnDefinitions},
      imported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  await pool.query(createTableSQL);
  console.log(`✅ Table ${tableName} créée avec ${columns.length} colonnes`);
}

// Fonction pour ajouter des colonnes manquantes
async function addMissingColumns(tableName: string, newColumns: any[]): Promise<string[]> {
  const addedColumns: string[] = [];
  
  for (const column of newColumns) {
    try {
      const alterSQL = `ALTER TABLE ${tableName} ADD COLUMN ${column.sqlName} ${column.dataType}`;
      await pool.query(alterSQL);
      addedColumns.push(column.sqlName);
      console.log(`✅ Colonne ${column.sqlName} ajoutée à ${tableName}`);
    } catch (error) {
      console.error(`❌ Erreur lors de l'ajout de la colonne ${column.sqlName}:`, error);
    }
  }
  
  return addedColumns;
}

// Route principale
router.post('/', async (req, res) => {
  try {
    console.log('📥 Nouvelle demande d\'exploration Google Sheets');
    
    // Validation des données d'entrée
    const validationResult = ExploreSheetSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        error: 'Données invalides',
        details: validationResult.error.errors
      });
    }

    const { spreadsheetId, accessToken } = validationResult.data;

    // Configuration de l'authentification Google
    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });
    
    const sheets = google.sheets({ version: 'v4', auth });

    // Récupération des informations du spreadsheet
    console.log('🔍 Récupération des onglets du spreadsheet...');
    const spreadsheetInfo = await sheets.spreadsheets.get({
      spreadsheetId,
    });

    const sheetNames = spreadsheetInfo.data.sheets?.map(sheet => 
      sheet.properties?.title
    ).filter(Boolean) || [];

    console.log(`📋 ${sheetNames.length} onglets trouvés: ${sheetNames.join(', ')}`);

    const modifiedTables: string[] = [];
    const results = [];

    // Traitement de chaque onglet
    for (const sheetName of sheetNames) {
      if (!sheetName) continue;
      
      console.log(`🔄 Traitement de l'onglet: ${sheetName}`);
      
      const tableName = `import_${sanitizeSQLName(sheetName)}`;
      const columns = await analyzeSheetColumns(sheets, spreadsheetId, sheetName);
      
      if (columns.length === 0) {
        console.log(`⚠️ Aucune colonne détectée pour ${sheetName}`);
        continue;
      }

      console.log(`📊 ${columns.length} colonnes détectées pour ${sheetName}`);

      // Vérifier si la table existe
      const exists = await tableExists(tableName);
      
      if (!exists) {
        // Créer la table
        await createTable(tableName, columns);
        modifiedTables.push(tableName);
        results.push({
          sheetName,
          tableName,
          action: 'created',
          columns: columns.length,
          columnDetails: columns
        });
      } else {
        // Comparer et ajouter les colonnes manquantes
        const existingColumns = await getExistingColumns(tableName);
        const newColumns = columns.filter(col => 
          !existingColumns.hasOwnProperty(col.sqlName)
        );
        
        if (newColumns.length > 0) {
          const addedColumns = await addMissingColumns(tableName, newColumns);
          if (addedColumns.length > 0) {
            modifiedTables.push(tableName);
          }
          
          results.push({
            sheetName,
            tableName,
            action: 'modified',
            addedColumns: addedColumns.length,
            columnDetails: newColumns
          });
        } else {
          results.push({
            sheetName,
            tableName,
            action: 'no_changes',
            columns: columns.length
          });
        }
      }
    }

    console.log(`✅ Exploration terminée. ${modifiedTables.length} tables modifiées/créées`);

    res.json({
      success: true,
      message: `Exploration terminée avec succès`,
      modifiedTables,
      results,
      summary: {
        totalSheets: sheetNames.length,
        processedSheets: results.length,
        modifiedTables: modifiedTables.length
      }
    });

  } catch (error) {
    console.error('❌ Erreur lors de l\'exploration:', error);
    
    res.status(500).json({
      success: false,
      error: 'Erreur lors de l\'exploration du Google Sheet',
      details: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
});

export default router;