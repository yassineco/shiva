#!/usr/bin/env tsx

/**
 * Script de seeding pour les activités BPO avec mapping complet
 * Lit le fichier CSV et insère les données dans la table activities
 */

import * as fs from 'fs';
import * as path from 'path';
import { db } from './index';
import { activities } from './schema';
import type { NewActivity } from './schema';

// Interface pour le parsing CSV
interface ActivityCSVRow {
  jobcode: string;
  label: string;
  bu_name: string;
  site: string;
  sector: string;
  activity_type: string | null;
  billing_type: string | null;
  is_active: string;
}

// Fonction pour parser une ligne CSV
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

// Fonction pour parser le fichier CSV
function parseCSV(content: string): ActivityCSVRow[] {
  const lines = content.split('\n').filter(line => line.trim());
  const headers = parseCSVLine(lines[0]);
  
  return lines.slice(1).map(line => {
    const values = parseCSVLine(line);
    const row: any = {};
    
    headers.forEach((header, index) => {
      const value = values[index] || '';
      
      // Conversion des valeurs spéciales
      if (header === 'activity_type' || header === 'billing_type') {
        row[header] = value === '' || value.toLowerCase() === 'null' ? null : value;
      } else if (header === 'is_active') {
        row[header] = value;
      } else {
        row[header] = value;
      }
    });
    
    return row as ActivityCSVRow;
  });
}

// Fonction pour convertir CSV row en NewActivity
function csvRowToActivity(row: ActivityCSVRow): NewActivity {
  return {
    jobcode: row.jobcode,
    label: row.label,
    buName: row.bu_name,
    site: row.site,
    sector: row.sector,
    activityType: row.activity_type,
    billingType: row.billing_type,
    isActive: row.is_active === 'true' || row.is_active === true
  };
}

// Fonction principale de seeding
export async function seedActivities() {
  try {
    console.log('🎯 Starting activities seeding...');

    // 1. Lire le fichier CSV (ES module compatible)
    const currentDir = path.dirname(new URL(import.meta.url).pathname);
    const csvPath = path.join(currentDir, '../data/activities.csv');
    
    if (!fs.existsSync(csvPath)) {
      throw new Error(`CSV file not found: ${csvPath}`);
    }
    
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    console.log('📄 CSV file loaded successfully');

    // 2. Parser le CSV
    const csvRows = parseCSV(csvContent);
    console.log(`📊 Parsed ${csvRows.length} activities from CSV`);

    // 3. Nettoyer les données existantes
    console.log('🧹 Cleaning existing activities...');
    await db.delete(activities);

    // 4. Convertir et insérer les nouvelles données
    const activitiesData = csvRows.map(csvRowToActivity);
    
    console.log('💾 Inserting activities into database...');
    const insertedActivities = await db.insert(activities).values(activitiesData).returning();
    
    console.log('✅ Activities seeding completed successfully!');
    console.log(`📈 Summary:`);
    console.log(`   - Total activities inserted: ${insertedActivities.length}`);
    console.log(`   - Active activities: ${insertedActivities.filter(a => a.isActive).length}`);
    console.log(`   - Inactive activities: ${insertedActivities.filter(a => !a.isActive).length}`);
    
    // 5. Afficher un résumé par site
    const siteSummary = insertedActivities.reduce((acc, activity) => {
      if (!acc[activity.site]) {
        acc[activity.site] = { total: 0, active: 0 };
      }
      acc[activity.site].total++;
      if (activity.isActive) acc[activity.site].active++;
      return acc;
    }, {} as Record<string, { total: number; active: number }>);
    
    console.log(`\n📍 Activities by site:`);
    Object.entries(siteSummary).forEach(([site, stats]) => {
      console.log(`   - ${site}: ${stats.active}/${stats.total} active`);
    });

    return {
      total: insertedActivities.length,
      active: insertedActivities.filter(a => a.isActive).length,
      inactive: insertedActivities.filter(a => !a.isActive).length
    };

  } catch (error) {
    console.error('❌ Activities seeding failed:', error);
    throw error;
  }
}

// Fonction pour désactiver les activités non affectées
export async function deactivateUnassignedActivities(jobcodes: string[]) {
  try {
    console.log('🚫 Deactivating unassigned activities...');
    
    // Désactiver toutes les activités qui ne sont pas dans la liste
    const result = await db
      .update(activities)
      .set({ isActive: false })
      .where(sql`jobcode NOT IN (${jobcodes.map(code => `'${code}'`).join(',')})`);
    
    console.log(`✅ Deactivated activities not in assigned list`);
    return result;
    
  } catch (error) {
    console.error('❌ Failed to deactivate activities:', error);
    throw error;
  }
}

// Script exécutable (ES module compatible)
if (import.meta.url === `file://${process.argv[1]}`) {
  seedActivities()
    .then((results) => {
      console.log('✅ Activities seed script completed');
      console.log('🔗 Next steps:');
      console.log('   1. Run: npm run dev');
      console.log('   2. Check: /api/activities');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Activities seed script failed:', error);
      process.exit(1);
    });
}