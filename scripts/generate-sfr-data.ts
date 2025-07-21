import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

const sql = neon(DATABASE_URL);
const db = drizzle(sql);

// Métriques SFR basées sur votre glossaire
const sfrMetrics = {
  // PRODUCTIVITE
  absence: { min: 3, max: 12, unit: '%', category: 'Production' },
  sph_vv_hl: { min: 0.06, max: 0.40, unit: 'ratio', category: 'Production' },
  occupation: { min: 55, max: 85, unit: '%', category: 'Production' },
  pauses: { min: 8, max: 18, unit: '%', category: 'Production' },
  
  // FINANCIER
  cah_vv_hl: { min: 5, max: 15, unit: '€', category: 'Finance' },
  
  // QUALITE DE PRESTATION
  activation: { min: 75, max: 95, unit: '%', category: 'Qualite' },
  churn_mobile_30j: { min: 1, max: 10, unit: '%', category: 'Qualite' },
  haute_valeur: { min: 35, max: 65, unit: '%', category: 'Qualite' },
  raccordement: { min: 65, max: 85, unit: '%', category: 'Qualite' },
  rr_fixe: { min: 1, max: 10, unit: '%', category: 'Qualite' },
  is_refus: { min: 6.5, max: 8.5, unit: 'score', category: 'Qualite' },
  
  // VALEUR DE PRESTATION
  plm: { min: 15, max: 40, unit: '%', category: 'Televente' },
  rr_mobile: { min: 1, max: 10, unit: '%', category: 'Televente' },
  pc: { min: 45, max: 80, unit: '%', category: 'Televente' }
};

// Fonction pour générer une valeur réaliste
function generateRealisticValue(metric: any, date: Date): number {
  const { min, max } = metric;
  const baseValue = min + (max - min) * Math.random();
  
  // Ajouter des variations temporelles réalistes
  const dayOfWeek = date.getDay();
  const hour = date.getHours();
  
  // Moins bon le vendredi et lundi
  let weekdayFactor = 1;
  if (dayOfWeek === 1 || dayOfWeek === 5) weekdayFactor = 0.9;
  if (dayOfWeek === 0 || dayOfWeek === 6) weekdayFactor = 0.85; // Weekend
  
  // Variation selon l'heure (pics d'activité)
  let hourFactor = 1;
  if (hour >= 9 && hour <= 11) hourFactor = 1.1; // Pic matin
  if (hour >= 14 && hour <= 16) hourFactor = 1.05; // Pic après-midi
  if (hour < 8 || hour > 18) hourFactor = 0.8; // Heures creuses
  
  // Limiter la valeur à une précision safe pour la DB (max 2 décimales, valeur < 10)
  const finalValue = baseValue * weekdayFactor * hourFactor;
  return Math.min(9.99, Math.round(finalValue * 100) / 100);
}

async function generateSfrData() {
  console.log("🚀 Génération des données SFR Télévente...");
  
  // Récupérer l'ID du site Atlas et du programme SFR
  const atlasResult = await sql`SELECT id FROM sites WHERE name = 'Atlas'`;
  const sfrResult = await sql`SELECT id FROM programs WHERE name = 'SFR Télévente'`;
  
  if (atlasResult.length === 0 || sfrResult.length === 0) {
    throw new Error("Site Atlas ou programme SFR Télévente non trouvé");
  }
  
  const atlasId = atlasResult[0].id;
  const sfrId = sfrResult[0].id;
  
  // Générer 30 jours de données
  const today = new Date();
  const dataPoints = [];
  
  for (let day = 0; day < 30; day++) {
    const date = new Date(today);
    date.setDate(date.getDate() - day);
    
    // Générer plusieurs points par jour (simule les mesures toutes les 4h)
    for (let hour = 8; hour <= 20; hour += 4) {
      const measureDate = new Date(date);
      measureDate.setHours(hour, 0, 0, 0);
      
      // Générer toutes les métriques SFR
      for (const [metricName, config] of Object.entries(sfrMetrics)) {
        const value = generateRealisticValue(config, measureDate);
        
        dataPoints.push({
          siteId: atlasId,
          programId: sfrId,
          date: measureDate.toISOString(),
          category: config.category,
          kpiName: metricName.toUpperCase(),
          value: value,
          unit: config.unit,
          
          // Mapping vers les anciens champs pour compatibilité
          aht: metricName === 'sph_vv_hl' ? value : null,
          occupancy: metricName === 'occupation' ? value : null,
          qaScore: metricName === 'is_refus' ? value : null,
          costPerContact: metricName === 'cah_vv_hl' ? value : null,
          margin: metricName === 'plm' ? value : null,
          csat: metricName === 'activation' ? value : null
        });
      }
    }
  }
  
  // Insérer les données par batch
  console.log(`📊 Insertion de ${dataPoints.length} points de données...`);
  
  for (const data of dataPoints) {
    await sql`
      INSERT INTO kpi_data (
        site_id, program_id, date, category, kpi_name, value, unit,
        aht, occupancy, qa_score, cost_per_contact, margin, csat
      ) VALUES (
        ${data.siteId}, ${data.programId}, ${data.date}, ${data.category}, 
        ${data.kpiName}, ${data.value}, ${data.unit},
        ${data.aht}, ${data.occupancy}, ${data.qaScore}, 
        ${data.costPerContact}, ${data.margin}, ${data.csat}
      )
    `;
  }
  
  console.log("✅ Données SFR Télévente générées avec succès !");
  
  // Statistiques
  const stats = await sql`
    SELECT 
      category,
      COUNT(*) as count,
      AVG(value) as avg_value
    FROM kpi_data 
    WHERE site_id = ${atlasId} AND program_id = ${sfrId}
    GROUP BY category
  `;
  
  console.log("📈 Statistiques générées :");
  stats.forEach(stat => {
    console.log(`  ${stat.category}: ${stat.count} points, moyenne: ${Math.round(stat.avg_value * 100) / 100}`);
  });
}

// Exécuter directement
generateSfrData().catch(console.error);

export { generateSfrData };