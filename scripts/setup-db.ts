#!/usr/bin/env tsx

/**
 * Script de setup complet de la base de données SHIVA
 * Exécute les migrations et le seeding en une seule commande
 */

import { testConnection } from '../server/db/index';
import { seedDatabase } from '../server/db/seed';

async function setupDatabase() {
  console.log('🚀 SHIVA Database Setup Starting...\n');

  try {
    // 1. Test de connexion
    console.log('1️⃣ Testing database connection...');
    const connected = await testConnection();
    if (!connected) {
      throw new Error('Database connection failed');
    }

    // 2. Note: Les migrations Drizzle seront appliquées avec db:push
    console.log('\n2️⃣ Database schema will be applied with "npm run db:push"');
    console.log('   Please run: npm run db:push');

    // 3. Seeding des données
    console.log('\n3️⃣ Seeding database with initial data...');
    const seedResults = await seedDatabase();

    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📊 Final Summary:');
    console.log(`   ✅ Sites created: ${seedResults.sites}`);
    console.log(`   ✅ Activities created: ${seedResults.activities}`);
    console.log(`   ✅ KPI records created: ${seedResults.kpiRecords}`);
    console.log(`   ✅ Thresholds created: ${seedResults.thresholds}`);
    
    console.log('\n🔗 Next steps:');
    console.log('   1. Run: npm run db:push (to apply schema)');
    console.log('   2. Start server: npm run dev');
    console.log('   3. Access dashboard: http://localhost:5000');

  } catch (error) {
    console.error('\n❌ Database setup failed:', error);
    process.exit(1);
  }
}

// Exécuter si appelé directement (ES module compatible)
if (import.meta.url === `file://${process.argv[1]}`) {
  setupDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Setup failed:', error);
      process.exit(1);
    });
}

export { setupDatabase };