#!/usr/bin/env tsx

/**
 * Script de vérification du statut de la base de données SHIVA
 * Affiche un rapport complet des données présentes
 */

import { db } from '../server/db/index';
import { sites, activities, kpiRecords, thresholds } from '../server/db/schema';
import { count, sql } from 'drizzle-orm';

async function checkDatabaseStatus() {
  console.log('📊 SHIVA Database Status Report\n');

  try {
    // 1. Vérifier les sites
    console.log('🏢 Sites:');
    const sitesList = await db.select().from(sites);
    console.log(`   Total: ${sitesList.length}`);
    sitesList.forEach(site => {
      console.log(`   - ${site.name} (${site.buCode})`);
    });

    // 2. Vérifier les activités
    console.log('\n🎯 Activities:');
    const activitiesList = await db.select({
      id: activities.id,
      name: activities.name,
      subType: activities.subType,
      siteName: sites.name
    }).from(activities)
      .leftJoin(sites, sql`${activities.siteId} = ${sites.id}`);
    
    console.log(`   Total: ${activitiesList.length}`);
    activitiesList.forEach(activity => {
      const subTypeStr = activity.subType ? ` (${activity.subType})` : '';
      console.log(`   - ${activity.name}${subTypeStr} @ ${activity.siteName}`);
    });

    // 3. Vérifier les KPIs
    console.log('\n📈 KPI Records:');
    const [kpiCount] = await db.select({ count: count() }).from(kpiRecords);
    console.log(`   Total records: ${kpiCount.count}`);

    // Statistiques par domaine
    const kpiByDomain = await db.select({
      domain: kpiRecords.domain,
      count: count()
    }).from(kpiRecords)
      .groupBy(kpiRecords.domain);

    kpiByDomain.forEach(stat => {
      console.log(`   - ${stat.domain}: ${stat.count} records`);
    });

    // 4. Vérifier les seuils
    console.log('\n⚠️ Thresholds:');
    const thresholdsList = await db.select().from(thresholds);
    console.log(`   Total: ${thresholdsList.length}`);
    thresholdsList.forEach(threshold => {
      const minStr = threshold.criticalMin ? `min: ${threshold.criticalMin}` : '';
      const maxStr = threshold.criticalMax ? `max: ${threshold.criticalMax}` : '';
      const range = [minStr, maxStr].filter(Boolean).join(', ');
      console.log(`   - ${threshold.domain}.${threshold.name} (${range})`);
    });

    // 5. Vérifier les données récentes
    console.log('\n🕒 Recent Data:');
    const recentKpis = await db.select({
      date: kpiRecords.date,
      siteName: sites.name,
      domain: kpiRecords.domain,
      name: kpiRecords.name,
      value: kpiRecords.value,
      unit: kpiRecords.unit
    }).from(kpiRecords)
      .leftJoin(sites, sql`${kpiRecords.siteId} = ${sites.id}`)
      .orderBy(sql`${kpiRecords.date} DESC`)
      .limit(5);

    recentKpis.forEach(kpi => {
      console.log(`   ${kpi.date} | ${kpi.siteName} | ${kpi.domain}.${kpi.name}: ${kpi.value}${kpi.unit}`);
    });

    console.log('\n✅ Database status check completed successfully!');

  } catch (error) {
    console.error('\n❌ Database status check failed:', error);
    process.exit(1);
  }
}

// Exécuter si appelé directement (ES module compatible)
if (import.meta.url === `file://${process.argv[1]}`) {
  checkDatabaseStatus()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Status check failed:', error);
      process.exit(1);
    });
}

export { checkDatabaseStatus };