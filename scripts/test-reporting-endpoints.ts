/**
 * Script de test pour les nouveaux endpoints de reporting KPI
 * Usage: tsx scripts/test-reporting-endpoints.ts
 */

interface ApiResponse {
  kpiName: string;
  value: number;
  unit: string;
}

interface TimeseriesResponse extends ApiResponse {
  date: string;
}

async function testReportingEndpoints() {
  const baseUrl = 'http://localhost:5000';
  
  console.log('🚀 Test des endpoints de reporting KPI SHIVA\n');

  try {
    // 1. Login pour obtenir le token
    console.log('1. Connexion...');
    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });

    if (!loginResponse.ok) {
      throw new Error('Échec de la connexion');
    }

    const cookies = loginResponse.headers.get('set-cookie') || '';
    console.log('✅ Connexion réussie\n');

    // 2. Test de l'endpoint aggregate
    console.log('2. Test endpoint /api/kpi/aggregate');
    
    const aggregateTests = [
      {
        name: 'Finance - Moyenne',
        params: 'category=Finance&stat=avg'
      },
      {
        name: 'Production - Maximum',
        params: 'category=Production&stat=max&site=1'
      },
      {
        name: 'RH - Minimum avec filtre programme',
        params: 'category=RH&stat=min&program=2'
      },
      {
        name: 'Finance - Période spécifique',
        params: 'category=Finance&stat=sum&date_from=2025-07-01&date_to=2025-07-18'
      }
    ];

    for (const test of aggregateTests) {
      console.log(`   📊 ${test.name}:`);
      const response = await fetch(`${baseUrl}/api/kpi/aggregate?${test.params}`, {
        headers: { 'Cookie': cookies }
      });
      
      if (response.ok) {
        const data: ApiResponse[] = await response.json();
        console.log(`      ✅ ${data.length} KPI agrégés retournés`);
        data.slice(0, 2).forEach(kpi => {
          console.log(`         - ${kpi.kpiName}: ${kpi.value} ${kpi.unit}`);
        });
      } else {
        console.log(`      ❌ Erreur ${response.status}: ${await response.text()}`);
      }
    }

    console.log('\n3. Test endpoint /api/kpi/timeseries');
    
    const timeseriesTests = [
      {
        name: 'Finance - Par jour',
        params: 'category=Finance&interval=day'
      },
      {
        name: 'Production - Par semaine, site spécifique',
        params: 'category=Production&interval=week&site=2'
      },
      {
        name: 'RH - Par mois, programme spécifique',
        params: 'category=RH&interval=month&program=3'
      }
    ];

    for (const test of timeseriesTests) {
      console.log(`   📈 ${test.name}:`);
      const response = await fetch(`${baseUrl}/api/kpi/timeseries?${test.params}`, {
        headers: { 'Cookie': cookies }
      });
      
      if (response.ok) {
        const data: TimeseriesResponse[] = await response.json();
        console.log(`      ✅ ${data.length} points de données retournés`);
        
        // Grouper par KPI pour afficher un résumé
        const kpiGroups = data.reduce((acc, item) => {
          if (!acc[item.kpiName]) acc[item.kpiName] = [];
          acc[item.kpiName].push(item);
          return acc;
        }, {} as Record<string, TimeseriesResponse[]>);
        
        Object.entries(kpiGroups).forEach(([kpiName, points]) => {
          console.log(`         - ${kpiName}: ${points.length} points (${points[0]?.date} à ${points[points.length-1]?.date})`);
        });
      } else {
        console.log(`      ❌ Erreur ${response.status}: ${await response.text()}`);
      }
    }

    // 4. Test de validation des paramètres
    console.log('\n4. Test de validation des paramètres');
    
    const validationTests = [
      {
        name: 'Catégorie manquante',
        url: `${baseUrl}/api/kpi/aggregate?stat=avg`,
        expectedStatus: 400
      },
      {
        name: 'Catégorie invalide',
        url: `${baseUrl}/api/kpi/aggregate?category=Invalid&stat=avg`,
        expectedStatus: 400
      },
      {
        name: 'Statistique invalide',
        url: `${baseUrl}/api/kpi/aggregate?category=Finance&stat=invalid`,
        expectedStatus: 400
      },
      {
        name: 'Intervalle invalide',
        url: `${baseUrl}/api/kpi/timeseries?category=Finance&interval=invalid`,
        expectedStatus: 400
      }
    ];

    for (const test of validationTests) {
      console.log(`   🔍 ${test.name}:`);
      const response = await fetch(test.url, {
        headers: { 'Cookie': cookies }
      });
      
      if (response.status === test.expectedStatus) {
        console.log(`      ✅ Erreur ${response.status} retournée comme attendu`);
      } else {
        console.log(`      ❌ Statut inattendu: ${response.status} (attendu: ${test.expectedStatus})`);
      }
    }

    console.log('\n🎉 Tests terminés avec succès !');
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
    process.exit(1);
  }
}

// Exécuter les tests
if (import.meta.url === `file://${process.argv[1]}`) {
  testReportingEndpoints();
}

export { testReportingEndpoints };