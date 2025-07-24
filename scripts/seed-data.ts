import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { sites, programs, kpiData, users } from "@shared/schema";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

const sql = neon(DATABASE_URL);
const db = drizzle(sql);

// KPI definitions by category - EXTENDED FOR ADVANCED FINANCE & RH
const KPI_DEFINITIONS = {
  Finance: [
    // Indicateurs existants
    { name: "revenue", unit: "dollars", min: 50000, max: 200000 },
    { name: "cost_per_contact", unit: "dollars", min: 5.50, max: 12.00 },
    { name: "margin", unit: "percentage", min: 15, max: 35 },
    
    // 🆕 Nouveaux indicateurs financiers étendus
    { name: "budget", unit: "MAD", min: 500000, max: 2000000 },
    { name: "ca_vs_budget", unit: "ratio", min: 0.8, max: 1.2 },
    { name: "cm_budgeted", unit: "percentage", min: 25, max: 40 },
    { name: "cm_realized", unit: "percentage", min: 20, max: 45 },
    { name: "cm_gap", unit: "percentage", min: -10, max: 10 },
    { name: "ca_per_hour", unit: "MAD", min: 150, max: 400 }
  ],
  Production: [
    { name: "AHT", unit: "seconds", min: 180, max: 400 },
    { name: "Occupancy", unit: "percentage", min: 70, max: 95 },
    { name: "QA_score", unit: "percentage", min: 75, max: 98 }
  ],
  RH: [
    // Indicateurs existants
    { name: "turnover_rate", unit: "percentage", min: 8, max: 25 },
    { name: "absenteeism", unit: "percentage", min: 2, max: 15 },
    { name: "headcount", unit: "count", min: 45, max: 120 },
    
    // 🆕 Nouveaux indicateurs RH étendus
    { name: "hours_worked", unit: "hours", min: 1200, max: 2400 },
    { name: "credit_hours", unit: "hours", min: 100, max: 300 },
    { name: "absenteeism_rate", unit: "percentage", min: 3, max: 12 },
    { name: "productivity_rate", unit: "percentage", min: 65, max: 95 },
    { name: "availability_rate", unit: "percentage", min: 80, max: 98 }
  ]
} as const;

// Generate random value within range with realistic variance
function generateKpiValue(min: number, max: number, trend?: 'up' | 'down' | 'stable'): number {
  const baseValue = min + Math.random() * (max - min);
  const variation = trend === 'up' ? 0.1 : trend === 'down' ? -0.1 : 0;
  const randomVariation = (Math.random() - 0.5) * 0.2; // ±10% random variance
  
  return Math.max(min, Math.min(max, baseValue * (1 + variation + randomVariation)));
}

async function seedDatabase() {
  console.log("Starting database seeding...");

  try {
    // Create admin user
    await db.insert(users).values({
      username: "admin",
      password: "admin123", // In production, this should be hashed
      role: "admin"
    }).onConflictDoNothing();

    // Create sites
    const siteData = [
      { name: "Palmier", location: "Palmier Location" },
      { name: "Marina", location: "Marina Location" },
      { name: "Maarif", location: "Maarif Location" }
    ];

    for (const site of siteData) {
      await db.insert(sites).values(site).onConflictDoNothing();
    }

    // Create programs
    const programData = [
      { name: "Service Support", description: "Customer service and support operations" },
      { name: "Technical Support", description: "Technical assistance and troubleshooting" },
      { name: "Sales Support", description: "Sales assistance and lead qualification" },
      { name: "Billing Support", description: "Billing inquiries and payment processing" },
      { name: "Account Management", description: "Account maintenance and customer relations" },
      { name: "Back Office", description: "Administrative and back-office operations" }
    ];

    for (const program of programData) {
      await db.insert(programs).values(program).onConflictDoNothing();
    }

    // Get all sites and programs
    const allSites = await db.select().from(sites);
    const allPrograms = await db.select().from(programs);

    console.log(`Found ${allSites.length} sites and ${allPrograms.length} programs`);

    // Generate 30 days of KPI data for each site/program/category combination
    const kpiDataToInsert = [];
    const today = new Date();

    for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
      const date = new Date(today);
      date.setDate(date.getDate() - dayOffset);

      for (const site of allSites) {
        for (const program of allPrograms) {
          // Generate data for each KPI category
          for (const [category, kpis] of Object.entries(KPI_DEFINITIONS)) {
            for (const kpi of kpis) {
              const value = generateKpiValue(kpi.min, kpi.max);
              
              kpiDataToInsert.push({
                siteId: site.id,
                programId: program.id,
                date,
                category: category as "Finance" | "Production" | "RH",
                kpiName: kpi.name,
                value: value.toString(),
                unit: kpi.unit,
                // Legacy fields for backward compatibility
                aht: kpi.name === "AHT" ? value.toString() : null,
                occupancy: kpi.name === "Occupancy" ? value.toString() : null,
                qaScore: kpi.name === "QA_score" ? value.toString() : null,
                costPerContact: kpi.name === "cost_per_contact" ? value.toString() : null,
                margin: kpi.name === "margin" ? value.toString() : null,
                csat: Math.random() > 0.5 ? (3.5 + Math.random() * 1.5).toString() : null // Random CSAT between 3.5-5.0
              });
            }
          }
        }
      }
    }

    console.log(`Inserting ${kpiDataToInsert.length} KPI data records...`);

    // Insert data in batches to avoid overwhelming the database
    const batchSize = 100;
    for (let i = 0; i < kpiDataToInsert.length; i += batchSize) {
      const batch = kpiDataToInsert.slice(i, i + batchSize);
      await db.insert(kpiData).values(batch).onConflictDoNothing();
      
      if (i % (batchSize * 10) === 0) {
        console.log(`Inserted ${i + batch.length}/${kpiDataToInsert.length} records...`);
      }
    }

    console.log("Database seeding completed successfully!");
    console.log(`Generated data for ${allSites.length} sites, ${allPrograms.length} programs, and 3 KPI categories over 30 days`);
    
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}

// Run seeding if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => {
      console.log("Seeding completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Seeding failed:", error);
      process.exit(1);
    });
}

export { seedDatabase };