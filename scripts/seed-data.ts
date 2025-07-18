import { storage } from "../server/storage";

async function seedData() {
  console.log("Seeding data...");
  
  try {
    // The storage class already seeds initial data in its constructor
    // But we can add more data here if needed
    
    // Generate additional KPI data for more realistic trends
    const sites = await storage.getAllSites();
    const programs = await storage.getAllPrograms();
    
    // Generate data for the last 90 days
    const now = new Date();
    for (let day = 30; day < 90; day++) {
      const date = new Date(now);
      date.setDate(date.getDate() - day);
      
      for (const site of sites) {
        for (const program of programs) {
          await storage.createKpiData({
            siteId: site.id,
            programId: program.id,
            date,
            aht: (Math.random() * 180 + 180).toFixed(2), // 3-6 minutes in seconds
            occupancy: (Math.random() * 20 + 75).toFixed(2), // 75-95%
            qaScore: (Math.random() * 10 + 85).toFixed(2), // 85-95%
            costPerContact: (Math.random() * 2 + 2.5).toFixed(2), // $2.50-$4.50
            margin: (Math.random() * 15 + 15).toFixed(2), // 15-30%
            csat: (Math.random() * 1 + 4).toFixed(2), // 4-5
          });
        }
      }
    }
    
    // Create additional alert rules
    await storage.createAlertRule({
      name: "Low QA Score Alert",
      kpiType: "qaScore",
      thresholdType: "lower",
      thresholdValue: "90",
      isActive: true,
    });
    
    await storage.createAlertRule({
      name: "High Cost per Contact",
      kpiType: "costPerContact",
      thresholdType: "upper",
      thresholdValue: "4.00",
      isActive: true,
    });
    
    await storage.createAlertRule({
      name: "Low Customer Satisfaction",
      kpiType: "csat",
      thresholdType: "lower",
      thresholdValue: "4.0",
      isActive: true,
    });
    
    console.log("Data seeding completed successfully!");
  } catch (error) {
    console.error("Error seeding data:", error);
  }
}

// Run if called directly
if (require.main === module) {
  seedData();
}

export { seedData };
