#!/usr/bin/env tsx

/**
 * Script de test et documentation des nouvelles API authentiques PostgreSQL
 * Affiche un résumé complet des données intégrées avec le mapping BPO
 */

import { storage } from './storage-db';

async function displayAuthenticApiSummary() {
  console.log('🎯 SHIVA - API PostgreSQL avec Mapping Authentique BPO\n');

  try {
    // 1. Données générales
    const sites = await storage.getAllSites();
    const activities = await storage.getAllActivities();
    const activeActivities = await storage.getActiveActivities();
    const metrics = await storage.getKpiMetrics();

    console.log('📊 DONNÉES GÉNÉRALES');
    console.log(`   Sites BPO: ${sites.length}`);
    console.log(`   Activités totales: ${activities.length} (${activeActivities.length} actives)`);
    console.log(`   KPI Records: ${metrics.totalRecords.toLocaleString()}`);
    console.log(`   Alertes critiques: ${metrics.criticalCount.toLocaleString()}`);

    // 2. Répartition par site
    console.log('\n🏢 RÉPARTITION PAR SITE');
    for (const site of sites) {
      const siteActivities = await storage.getActivitiesBySite(site.name);
      const activeCount = siteActivities.filter(a => a.isActive).length;
      
      console.log(`   ${site.name} (${site.buCode}):`);
      console.log(`      └─ ${siteActivities.length} activités (${activeCount} actives)`);
      
      // Secteurs par site
      const sectors = [...new Set(siteActivities.filter(a => a.sector).map(a => a.sector))];
      console.log(`      └─ Secteurs: ${sectors.join(', ')}`);
    }

    // 3. Répartition sectorielle
    console.log('\n🎯 RÉPARTITION SECTORIELLE');
    const sectorCounts = activeActivities.reduce((acc, activity) => {
      const sector = activity.sector || 'Non défini';
      acc[sector] = (acc[sector] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    Object.entries(sectorCounts)
      .sort(([,a], [,b]) => b - a)
      .forEach(([sector, count]) => {
        console.log(`   ${sector}: ${count} activités`);
      });

    // 4. Types de facturation
    console.log('\n💰 TYPES DE FACTURATION');
    const billingTypes = activeActivities.reduce((acc, activity) => {
      const billing = activity.billingType || 'Non défini';
      acc[billing] = (acc[billing] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    Object.entries(billingTypes)
      .sort(([,a], [,b]) => b - a)
      .forEach(([billing, count]) => {
        console.log(`   ${billing}: ${count} activités`);
      });

    // 5. Activités importantes par site
    console.log('\n🔝 ACTIVITÉS PRINCIPALES PAR SITE');
    for (const site of sites) {
      const siteActivities = await storage.getActivitiesBySite(site.name);
      const mainActivities = siteActivities
        .filter(a => a.isActive && a.sector)
        .slice(0, 5);
      
      console.log(`   ${site.name}:`);
      mainActivities.forEach(activity => {
        console.log(`      └─ ${activity.jobcode}: ${activity.label} (${activity.sector})`);
      });
    }

    // 6. Dashboard summary
    console.log('\n📈 DASHBOARD SUMMARY');
    const summary = await storage.getDashboardSummary();
    console.log(`   AHT moyen: ${summary.metrics.aht.value}`);
    console.log(`   Occupancy: ${summary.metrics.occupancy.value}`);
    console.log(`   QA Score: ${summary.metrics.qaScore.value}`);
    console.log(`   Margin: ${summary.metrics.margin.value}`);
    console.log(`   Alertes: ${summary.alerts.critical} critiques, ${summary.alerts.total} total`);

    console.log('\n🔗 NOUVEAUX ENDPOINTS DISPONIBLES:');
    console.log('   GET /api/db/sites - Sites BPO avec BU codes');
    console.log('   GET /api/db/activities - Toutes activités avec jobcodes');
    console.log('   GET /api/db/activities/active - Activités actives uniquement');
    console.log('   GET /api/db/activities/site/:site - Activités par site');
    console.log('   GET /api/db/dashboard/ceo - Dashboard CEO avec données authentiques');
    console.log('   GET /api/db/mapping/site/:siteName - Mapping activités par site');
    console.log('   GET /api/db/analytics/sectors - Statistiques sectorielles');
    console.log('   GET /api/db/kpi-records - KPIs avec filtres avancés');

    console.log('\n✅ API PostgreSQL avec mapping BPO authentique prête !');

  } catch (error) {
    console.error('❌ Erreur lors du test des APIs:', error);
  }
}

// Script exécutable
if (import.meta.url === `file://${process.argv[1]}`) {
  displayAuthenticApiSummary()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('❌ Script failed:', error);
      process.exit(1);
    });
}

export { displayAuthenticApiSummary };