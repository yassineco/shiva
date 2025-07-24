import { db } from './index';
import { sites, activities, kpiRecords, thresholds } from './schema';
import type { NewSite, NewActivity, NewKpiRecord, NewThreshold } from './schema';

// Données des sites BPO authentiques
const sitesData: NewSite[] = [
  {
    name: 'Palmier',
    buCode: 'MAPALORGCC4',
    country: 'Maroc'
  },
  {
    name: 'Marina',
    buCode: 'MAMARENGSA1', 
    country: 'Maroc'
  },
  {
    name: 'Maarif',
    buCode: 'MAMEDFRECC1',
    country: 'Maroc'
  },
  {
    name: 'Atlas',
    buCode: 'MAATLSFRCC1',
    country: 'Maroc'
  }
];

// Fonction pour générer des activités par site
function generateActivities(siteIds: string[]): NewActivity[] {
  const activitiesMap = [
    { siteIndex: 0, name: 'Orange Convergent Service Client', subType: null }, // Palmier
    { siteIndex: 1, name: 'Engie TLV', subType: null }, // Marina
    { siteIndex: 2, name: 'Free Everest', subType: null }, // Maarif
    { siteIndex: 3, name: 'SFR Télévente', subType: 'CQTE' }, // Atlas CQTE
    { siteIndex: 3, name: 'SFR Télévente', subType: 'LEADS' }, // Atlas LEADS
    { siteIndex: 3, name: 'SFR Télévente', subType: 'PARC' }, // Atlas PARC
  ];

  return activitiesMap.map(activity => ({
    siteId: siteIds[activity.siteIndex],
    name: activity.name,
    subType: activity.subType
  }));
}

// Fonction pour générer des KPIs aléatoires
function generateKpiRecords(siteIds: string[], activityIds: string[]): NewKpiRecord[] {
  const domains = ['Finance', 'RH', 'Production', 'Qualité'];
  const kpisByDomain = {
    'Finance': [
      { name: 'Revenue', unit: 'MAD' },
      { name: 'Margin', unit: '%' },
      { name: 'Cost per Contact', unit: 'MAD' }
    ],
    'RH': [
      { name: 'Turnover Rate', unit: '%' },
      { name: 'Absenteeism', unit: '%' },
      { name: 'Headcount', unit: 'agents' }
    ],
    'Production': [
      { name: 'AHT', unit: 'minutes' },
      { name: 'Occupancy', unit: '%' },
      { name: 'FCR', unit: '%' }
    ],
    'Qualité': [
      { name: 'QA Score', unit: '%' },
      { name: 'CSAT', unit: '%' },
      { name: 'NPS', unit: 'score' }
    ]
  };

  const records: NewKpiRecord[] = [];
  const today = new Date();
  
  // Générer 30 jours de données
  for (let day = 0; day < 30; day++) {
    const date = new Date(today);
    date.setDate(date.getDate() - day);
    const dateStr = date.toISOString().split('T')[0];

    // Pour chaque site et activité
    siteIds.forEach((siteId, siteIndex) => {
      const siteActivityIds = activityIds.filter((_, index) => {
        if (siteIndex === 3) return index >= 3; // Atlas a 3 activités
        return index === siteIndex; // Autres sites ont 1 activité
      });

      siteActivityIds.forEach(activityId => {
        domains.forEach(domain => {
          kpisByDomain[domain as keyof typeof kpisByDomain].forEach(kpi => {
            // Valeurs réalistes selon le KPI
            let value: number;
            let isCritical = false;

            switch (kpi.name) {
              case 'Revenue':
                value = Math.random() * 500000 + 100000; // 100K-600K MAD
                break;
              case 'Margin':
                value = Math.random() * 40 + 10; // 10-50%
                isCritical = value < 15;
                break;
              case 'Turnover Rate':
                value = Math.random() * 25 + 5; // 5-30%
                isCritical = value > 20;
                break;
              case 'Occupancy':
                value = Math.random() * 20 + 70; // 70-90%
                isCritical = value < 75;
                break;
              case 'AHT':
                value = Math.random() * 10 + 5; // 5-15 minutes
                isCritical = value > 12;
                break;
              case 'QA Score':
                value = Math.random() * 30 + 70; // 70-100%
                isCritical = value < 80;
                break;
              default:
                value = Math.random() * 90 + 10; // 10-100 par défaut
                isCritical = Math.random() < 0.1; // 10% chance critique
            }

            records.push({
              date: dateStr,
              siteId,
              activityId,
              domain,
              name: kpi.name,
              value: Math.round(value * 100) / 100, // 2 décimales
              unit: kpi.unit,
              isCritical,
              source: 'mock'
            });
          });
        });
      });
    });
  }

  return records;
}

// Seuils critiques
const thresholdsData: NewThreshold[] = [
  {
    domain: 'Finance',
    name: 'Margin',
    criticalMin: 15,
    criticalMax: null
  },
  {
    domain: 'RH',
    name: 'Turnover Rate',
    criticalMin: null,
    criticalMax: 20
  },
  {
    domain: 'Production',
    name: 'Occupancy',
    criticalMin: 75,
    criticalMax: null
  },
  {
    domain: 'Production',
    name: 'AHT',
    criticalMin: null,
    criticalMax: 12
  },
  {
    domain: 'Qualité',
    name: 'QA Score',
    criticalMin: 80,
    criticalMax: null
  }
];

// Fonction principale de seed
export async function seedDatabase() {
  try {
    console.log('🌱 Starting database seed...');

    // 1. Nettoyer les tables existantes
    console.log('🧹 Cleaning existing data...');
    await db.delete(kpiRecords);
    await db.delete(activities);
    await db.delete(sites);
    await db.delete(thresholds);

    // 2. Insérer les sites
    console.log('🏢 Inserting sites...');
    const insertedSites = await db.insert(sites).values(sitesData).returning();
    const siteIds = insertedSites.map(site => site.id);
    console.log(`✅ Created ${insertedSites.length} sites`);

    // 3. Insérer les activités
    console.log('🎯 Inserting activities...');
    const activitiesData = generateActivities(siteIds);
    const insertedActivities = await db.insert(activities).values(activitiesData).returning();
    const activityIds = insertedActivities.map(activity => activity.id);
    console.log(`✅ Created ${insertedActivities.length} activities`);

    // 4. Insérer les seuils
    console.log('⚠️ Inserting thresholds...');
    const insertedThresholds = await db.insert(thresholds).values(thresholdsData).returning();
    console.log(`✅ Created ${insertedThresholds.length} thresholds`);

    // 5. Générer et insérer les KPIs
    console.log('📊 Generating KPI records...');
    const kpiData = generateKpiRecords(siteIds, activityIds);
    
    // Insérer par chunks pour éviter les limites de requête
    const chunkSize = 1000;
    let totalInserted = 0;
    
    for (let i = 0; i < kpiData.length; i += chunkSize) {
      const chunk = kpiData.slice(i, i + chunkSize);
      await db.insert(kpiRecords).values(chunk);
      totalInserted += chunk.length;
      console.log(`📈 Inserted ${totalInserted}/${kpiData.length} KPI records...`);
    }

    console.log('🎉 Database seed completed successfully!');
    console.log(`📊 Summary:`);
    console.log(`   - Sites: ${insertedSites.length}`);
    console.log(`   - Activities: ${insertedActivities.length}`);
    console.log(`   - KPI Records: ${totalInserted}`);
    console.log(`   - Thresholds: ${insertedThresholds.length}`);

    return {
      sites: insertedSites.length,
      activities: insertedActivities.length,
      kpiRecords: totalInserted,
      thresholds: insertedThresholds.length
    };

  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  }
}

// Script exécutable (ES module compatible)
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => {
      console.log('✅ Seed script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seed script failed:', error);
      process.exit(1);
    });
}