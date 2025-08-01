import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import newRoutes from "./routes-new";
import { insertKpiDataSchema, insertAlertRuleSchema } from "@shared/schema";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { setupWebSocket } from "./websocket";
import { ingestRealData } from "./api/ingest-real-data";

const JWT_SECRET = process.env.JWT_SECRET || "shiva-secret-key";

// Authentication middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: 'Username and password required' });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // In production, passwords should be hashed
      if (user.password !== password) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.cookie('token', token, {
        httpOnly: true,
        secure: false, // Set to false for development
        sameSite: 'lax', // Changed from 'strict' to 'lax'
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });

      res.json({ 
        user: { id: user.id, username: user.username, role: user.role },
        token 
      });
    } catch (error) {
      res.status(500).json({ message: 'Login failed' });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json({ id: user.id, username: user.username, role: user.role });
    } catch (error) {
      res.status(500).json({ message: 'Failed to get user info' });
    }
  });

  // Sites routes
  app.get("/api/sites", authenticateToken, async (req, res) => {
    try {
      const sites = await storage.getAllSites();
      res.json(sites);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch sites' });
    }
  });

  // Programs routes
  app.get("/api/programs", authenticateToken, async (req, res) => {
    try {
      const programs = await storage.getAllPrograms();
      res.json(programs);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch programs' });
    }
  });

  // KPI routes
  app.get("/api/kpi", authenticateToken, async (req, res) => {
    try {
      const { site, program, date_from, date_to, category } = req.query;
      
      const filters: any = {};
      if (site) filters.siteId = parseInt(site as string);
      if (program) filters.programId = parseInt(program as string);
      if (date_from) filters.dateFrom = new Date(date_from as string);
      if (date_to) filters.dateTo = new Date(date_to as string);
      if (category) filters.category = category as "Finance" | "Production" | "RH";

      const kpiData = await storage.getKpiData(filters);
      res.json(kpiData);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch KPI data' });
    }
  });

  // KPI by category route
  app.get("/api/kpi/category/:category", authenticateToken, async (req, res) => {
    try {
      const { category } = req.params;
      const { site, program } = req.query;
      
      if (!["Finance", "Production", "RH"].includes(category)) {
        return res.status(400).json({ message: 'Invalid category. Must be Finance, Production, or RH' });
      }

      const siteId = site ? parseInt(site as string) : undefined;
      const programId = program ? parseInt(program as string) : undefined;

      const kpiData = await storage.getKpiByCategory(category as "Finance" | "Production" | "RH", siteId, programId);
      res.json(kpiData);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch KPI data by category' });
    }
  });

  // KPI aggregate endpoint
  app.get("/api/kpi/aggregate", authenticateToken, async (req, res) => {
    try {
      const { category, stat, date_from, date_to, site, program } = req.query;
      
      if (!category) {
        return res.status(400).json({ message: 'Category parameter is required' });
      }

      if (!["Finance", "Production", "RH"].includes(category as string)) {
        return res.status(400).json({ message: 'Invalid category. Must be Finance, Production, or RH' });
      }

      const validStats = ['avg', 'sum', 'min', 'max'];
      if (stat && !validStats.includes(stat as string)) {
        return res.status(400).json({ message: 'Invalid stat. Must be avg, sum, min, or max' });
      }

      const filters: any = {
        category: category as "Finance" | "Production" | "RH"
      };
      
      if (site) filters.siteId = parseInt(site as string);
      if (program) filters.programId = parseInt(program as string);
      if (date_from) filters.dateFrom = new Date(date_from as string);
      if (date_to) filters.dateTo = new Date(date_to as string);

      const aggregatedData = await storage.getKpiAggregated(filters, stat as string || 'avg');
      res.json(aggregatedData);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch aggregated KPI data' });
    }
  });



  // KPI timeseries endpoint
  app.get("/api/kpi/timeseries", authenticateToken, async (req, res) => {
    try {
      const { category, site, program, interval } = req.query;
      
      if (!category) {
        return res.status(400).json({ message: 'Category parameter is required' });
      }

      if (!["Finance", "Production", "RH", "Qualite", "Televente"].includes(category as string)) {
        return res.status(400).json({ message: 'Invalid category. Must be Finance, Production, RH, Qualite, or Televente' });
      }

      const validIntervals = ['day', 'week', 'month'];
      if (interval && !validIntervals.includes(interval as string)) {
        return res.status(400).json({ message: 'Invalid interval. Must be day, week, or month' });
      }

      const filters: any = {
        category: category as "Finance" | "Production" | "RH" | "Qualite" | "Televente"
      };
      
      if (site) filters.siteId = parseInt(site as string);
      if (program) filters.programId = parseInt(program as string);

      const timeseriesData = await storage.getKpiTimeseries(filters, interval as string || 'day');
      res.json(timeseriesData);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch timeseries KPI data' });
    }
  });

  app.get("/api/kpi/metrics", authenticateToken, async (req, res) => {
    try {
      const { site, program } = req.query;
      
      const siteId = site ? parseInt(site as string) : undefined;
      const programId = program ? parseInt(program as string) : undefined;

      const metrics = await storage.getKpiMetrics(siteId, programId);
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch KPI metrics' });
    }
  });

  app.get("/api/kpi/site-performance", authenticateToken, async (req, res) => {
    try {
      const performance = await storage.getSitePerformance();
      res.json(performance);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch site performance' });
    }
  });

  app.post("/api/kpi", authenticateToken, async (req, res) => {
    try {
      const validatedData = insertKpiDataSchema.parse(req.body);
      const kpiData = await storage.createKpiData(validatedData);
      res.status(201).json(kpiData);
    } catch (error) {
      res.status(400).json({ message: 'Invalid KPI data', error });
    }
  });

  // Alert routes
  app.get("/api/alerts", authenticateToken, async (req, res) => {
    try {
      const { limit } = req.query;
      const alertLimit = limit ? parseInt(limit as string) : undefined;
      
      const alerts = await storage.getTriggeredAlerts(alertLimit);
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch alerts' });
    }
  });

  app.get("/api/alerts/triggered", authenticateToken, async (req, res) => {
    try {
      const alerts = await storage.getTriggeredAlerts(20);
      const activeAlerts = alerts.filter(alert => !alert.isAcknowledged);
      res.json(activeAlerts);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch triggered alerts' });
    }
  });

  app.post("/api/alerts", authenticateToken, async (req, res) => {
    try {
      const validatedData = insertAlertRuleSchema.parse(req.body);
      const alertRule = await storage.createAlertRule(validatedData);
      res.status(201).json(alertRule);
    } catch (error) {
      res.status(400).json({ message: 'Invalid alert rule data', error });
    }
  });

  app.post("/api/alerts/:id/acknowledge", authenticateToken, async (req: any, res) => {
    try {
      const alertId = parseInt(req.params.id);
      await storage.acknowledgeAlert(alertId, req.user.id);
      res.json({ message: 'Alert acknowledged' });
    } catch (error) {
      res.status(500).json({ message: 'Failed to acknowledge alert' });
    }
  });

  app.get("/api/alerts/rules", authenticateToken, async (req, res) => {
    try {
      const rules = await storage.getAllAlertRules();
      res.json(rules);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch alert rules' });
    }
  });

  // Dashboard summary endpoint
  app.get("/api/dashboard/summary", authenticateToken, async (req, res) => {
    try {
      const [metrics, sitePerformance, alerts] = await Promise.all([
        storage.getKpiMetrics(),
        storage.getSitePerformance(),
        storage.getTriggeredAlerts(10),
      ]);

      const activeAlerts = alerts.filter(alert => !alert.isAcknowledged);

      res.json({
        metrics,
        sitePerformance,
        alertCount: activeAlerts.length,
        recentAlerts: activeAlerts.slice(0, 5),
      });
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch dashboard summary' });
    }
  });

  // Test n8n connection endpoint
  app.get("/api/test-n8n-connection", async (req, res) => {
    try {
      console.log("🔍 Test de connectivité avec n8n...");
      
      const n8nHealthUrl = "http://localhost:5678/healthz";
      
      const response = await fetch(n8nHealthUrl, {
        method: "GET",
        headers: { "Accept": "application/json" }
      });

      const isHealthy = response.ok;
      const status = response.status;
      
      console.log(`📊 n8n Status: ${status} - ${isHealthy ? 'OK' : 'KO'}`);
      
      res.json({
        success: true,
        n8nStatus: {
          healthy: isHealthy,
          statusCode: status,
          url: n8nHealthUrl
        },
        webhookUrl: "http://localhost:5678/webhook-test/shiva-explore-trigger",
        message: isHealthy ? "n8n est accessible" : "n8n n'est pas accessible"
      });

    } catch (error) {
      console.error("❌ Erreur de connectivité n8n:", error);
      
      res.json({
        success: false,
        n8nStatus: {
          healthy: false,
          error: error instanceof Error ? error.message : "Erreur de connexion"
        },
        message: "Impossible de se connecter à n8n"
      });
    }
  });

  // Test trigger n8n webhook endpoint
  app.post("/api/test-n8n-trigger", async (req, res) => {
    try {
      console.log("🔄 Déclenchement du webhook n8n de test...");
      
      const testData = {
        spreadsheetId: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
        sheetName: "Class Data",
        timestamp: new Date().toISOString(),
        source: "SHIVA-Test-Trigger"
      };

      const webhookUrl = "http://localhost:5678/webhook-test/shiva-explore-trigger";
      
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testData)
      });

      if (response.ok) {
        const result = await response.text();
        console.log("✅ Webhook n8n déclenché avec succès");
        
        res.json({
          success: true,
          message: "Webhook n8n déclenché avec succès",
          data: testData,
          n8nResponse: result
        });
      } else {
        throw new Error(`Erreur HTTP ${response.status}: ${response.statusText}`);
      }

    } catch (error) {
      console.error("❌ Erreur lors du déclenchement du webhook n8n:", error);
      
      res.status(500).json({
        success: false,
        error: "Erreur lors du déclenchement du webhook n8n",
        details: error instanceof Error ? error.message : "Erreur inconnue"
      });
    }
  });

  // Route pour l'ingestion de données réelles via n8n
  app.post("/api/ingest-real-data", ingestRealData);

  // Hierarchy data
  const activities = [
    { id: 1, name: 'Service Support', description: 'Support client général', siteId: 1, isActive: true },
    { id: 2, name: 'Technical Support', description: 'Support technique', siteId: 1, isActive: true },
    { id: 3, name: 'SFR Télévente', description: 'Télévente SFR', siteId: 4, isActive: true },
    { id: 4, name: 'Sales Support', description: 'Support commercial', siteId: 2, isActive: true },
  ];

  const teams = [
    { id: 1, name: 'Équipe Alpha', siteId: 1, activityId: 1, supervisorId: 1, isActive: true },
    { id: 2, name: 'Équipe Beta', siteId: 1, activityId: 2, supervisorId: 2, isActive: true },
    { id: 3, name: 'Équipe SFR Orange', siteId: 4, activityId: 3, supervisorId: 3, isActive: true },
    { id: 4, name: 'Équipe Gamma', siteId: 2, activityId: 4, supervisorId: 4, isActive: true },
  ];

  const supervisors = [
    { id: 1, name: 'Sarah Johnson', email: 'sarah.johnson@company.com', teamId: 1, isActive: true },
    { id: 2, name: 'Mike Chen', email: 'mike.chen@company.com', teamId: 2, isActive: true },
    { id: 3, name: 'Imane Mazouni', email: 'imane.mazouni@company.com', teamId: 3, isActive: true },
    { id: 4, name: 'Alex Rivera', email: 'alex.rivera@company.com', teamId: 4, isActive: true },
  ];

  // Routes pour les activités - NOUVELLE VERSION AVEC DONNÉES POSTGRESQL
  app.get('/api/activities', authenticateToken, async (req, res) => {
    try {
      const { siteId } = req.query;
      
      // Mapping des anciens IDs vers les nouveaux noms de sites
      const siteIdToName = {
        1: 'PALMIER',
        2: 'MARINA', 
        3: 'MAARIF',
        4: 'ATLAS'
      };
      
      // Utiliser la nouvelle storage PostgreSQL
      const { storage: pgStorage } = await import('./storage-db');
      
      if (siteId) {
        const siteName = siteIdToName[parseInt(siteId as string) as keyof typeof siteIdToName];
        if (!siteName) {
          return res.status(404).json({ message: 'Site not found' });
        }
        
        const activities = await pgStorage.getActivitiesBySite(siteName);
        
        // Convertir au format attendu par le frontend
        const formattedActivities = activities
          .filter(activity => activity.isActive)
          .map((activity, index) => ({
            id: activity.id || index + 1,
            name: activity.label,
            description: `${activity.sector || 'Secteur non défini'} - ${activity.activityType || 'Type non défini'}`,
            siteId: parseInt(siteId as string),
            isActive: activity.isActive,
            jobcode: activity.jobcode,
            sector: activity.sector,
            billingType: activity.billingType,
            managers: Math.floor(Math.random() * 5) + 8, // 8-12 managers
            agents: Math.floor(Math.random() * 50) + 80,  // 80-130 agents
            margin: Math.round((Math.random() * 15 + 20) * 10) / 10, // 20-35%
            volume: Math.floor(Math.random() * 500) + 800 // 800-1300 calls/day
          }));
        
        res.json(formattedActivities);
      } else {
        // Toutes les activités de tous les sites
        const allActivities = await pgStorage.getActiveActivities();
        
        const formattedActivities = allActivities.map((activity, index) => {
          const siteNameToId = {
            'PALMIER': 1,
            'MARINA': 2,
            'MAARIF': 3,
            'ATLAS': 4
          };
          
          return {
            id: activity.id || index + 1,
            name: activity.label,
            description: `${activity.sector || 'Secteur non défini'} - ${activity.activityType || 'Type non défini'}`,
            siteId: siteNameToId[activity.site as keyof typeof siteNameToId] || 1,
            isActive: activity.isActive,
            jobcode: activity.jobcode,
            sector: activity.sector,
            billingType: activity.billingType,
            managers: Math.floor(Math.random() * 5) + 8,
            agents: Math.floor(Math.random() * 50) + 80,
            margin: Math.round((Math.random() * 15 + 20) * 10) / 10,
            volume: Math.floor(Math.random() * 500) + 800
          };
        });
        
        res.json(formattedActivities);
      }
    } catch (error) {
      console.error('Failed to fetch activities from PostgreSQL:', error);
      
      // Fallback vers l'ancien système en cas d'erreur
      const { siteId } = req.query;
      let filteredActivities = activities.filter(a => a.isActive);
      
      if (siteId) {
        filteredActivities = filteredActivities.filter(a => a.siteId === parseInt(siteId as string));
      }
      
      res.json(filteredActivities);
    }
  });

  // Routes pour les équipes
  app.get('/api/teams', authenticateToken, (req, res) => {
    const { activityId, siteId } = req.query;
    
    let filteredTeams = teams.filter(t => t.isActive);
    
    if (activityId) {
      filteredTeams = filteredTeams.filter(t => t.activityId === parseInt(activityId as string));
    }
    
    if (siteId) {
      filteredTeams = filteredTeams.filter(t => t.siteId === parseInt(siteId as string));
    }
    
    res.json(filteredTeams);
  });

  // Routes pour les superviseurs
  app.get('/api/supervisors', authenticateToken, (req, res) => {
    const { teamId } = req.query;
    
    let filteredSupervisors = supervisors.filter(s => s.isActive);
    
    if (teamId) {
      filteredSupervisors = filteredSupervisors.filter(s => s.teamId === parseInt(teamId as string));
    }
    
    res.json(filteredSupervisors);
  });

  // Routes pour les KPIs par rôle
  app.get('/api/kpis/ceo', authenticateToken, (req, res) => {
    const data = {
      globalRevenue: 45800000,
      consolidatedMargin: 28.5,
      topSites: [
        { site: 'Palmier', performance: 95.2, revenue: 15200000 },
        { site: 'Marina', performance: 92.8, revenue: 13800000 },
        { site: 'Atlas', performance: 89.1, revenue: 12100000 },
        { site: 'Maarif', performance: 87.3, revenue: 4700000 }
      ],
      roi: 34.2,
      copcRadar: {
        Leadership: 85,
        Planning: 92,
        Management: 88,
        People: 90,
        Process: 86,
        Technology: 83,
        Environment: 91,
        ContinuousImprovement: 87
      }
    };
    
    res.json(data);
  });

  app.get('/api/kpis/director', authenticateToken, (req, res) => {
    const data = {
      profitPerFte: 85600,
      occupancy: 87.3,
      absence: 4.2,
      marginByActivity: [
        { activity: 'Service Support', margin: 32.1, volume: 1240, target: 30.0 },
        { activity: 'Technical Support', margin: 28.7, volume: 856, target: 28.0 },
        { activity: 'SFR Télévente', margin: 26.8, volume: 634, target: 25.0 },
        { activity: 'Sales Support', margin: 35.2, volume: 423, target: 33.0 }
      ]
    };
    
    res.json(data);
  });

  // Route pour l'IA
  app.post('/api/ai/ask', authenticateToken, async (req, res) => {
    try {
      const { messages } = req.body;
      
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'Messages array is required' });
      }

      const openaiApiKey = process.env.OPENAI_API_KEY;
      if (!openaiApiKey) {
        return res.status(500).json({ error: 'OpenAI API key not configured' });
      }

      // Appel à l'API OpenAI
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openaiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: messages,
          max_tokens: 800,
          temperature: 0.7,
          presence_penalty: 0.1,
          frequency_penalty: 0.1,
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('OpenAI API Error:', errorData);
        return res.status(response.status).json({ 
          error: 'Erreur lors de l\'appel à OpenAI',
          details: errorData 
        });
      }

      const data = await response.json();
      
      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        return res.status(500).json({ error: 'Réponse invalide de OpenAI' });
      }

      const aiResponse = {
        content: data.choices[0].message.content,
        usage: data.usage,
        model: data.model
      };

      res.json(aiResponse);

    } catch (error) {
      console.error('Erreur dans handleAiAsk:', error);
      res.status(500).json({ 
        error: 'Erreur interne du serveur',
        message: error instanceof Error ? error.message : 'Erreur inconnue'
      });
    }
  });

  // Mount new PostgreSQL routes with prefix /api/db
  app.use("/api/db", newRoutes);

  // Site-specific KPI routes - intégration directe
  app.get('/api/site/:siteName/kpis', authenticateToken, (req, res) => {
    const { siteName } = req.params;
    
    const SITE_KPI_DATA = {
      'Palmier': {
        completudeBudget: 95.2,
        caRealise: 15200000,
        budget: 16000000,
        budgetRestant: 800000,
        budgetRestantPercent: 4.8,
        ratioEncadrement: 12.5,
        ratioEncadrementN1: 14.2,
        ratioEncadrementChange: -1.7,
        effectifManagers: 28,
        effectifAgents: 196,
        performance: 95.2,
        trend: 'up' as const
      },
      'Marina': {
        completudeBudget: 102.3,
        caRealise: 12800000,
        budget: 12500000,
        budgetRestant: -300000,
        budgetRestantPercent: -2.3,
        ratioEncadrement: 11.8,
        ratioEncadrementN1: 13.1,
        ratioEncadrementChange: -1.3,
        effectifManagers: 22,
        effectifAgents: 164,
        performance: 102.3,
        trend: 'up' as const
      },
      'Atlas': {
        completudeBudget: 89.1,
        caRealise: 12100000,
        budget: 13580000,
        budgetRestant: 1480000,
        budgetRestantPercent: 10.9,
        ratioEncadrement: 13.2,
        ratioEncadrementN1: 12.8,
        ratioEncadrementChange: 0.4,
        effectifManagers: 18,
        effectifAgents: 118,
        performance: 89.1,
        trend: 'stable' as const
      },
      'Maarif': {
        completudeBudget: 87.3,
        caRealise: 4700000,
        budget: 5385000,
        budgetRestant: 685000,
        budgetRestantPercent: 12.7,
        ratioEncadrement: 15.1,
        ratioEncadrementN1: 16.3,
        ratioEncadrementChange: -1.2,
        effectifManagers: 12,
        effectifAgents: 67,
        performance: 87.3,
        trend: 'up' as const
      }
    };
    
    const siteData = SITE_KPI_DATA[siteName as keyof typeof SITE_KPI_DATA];
    
    if (!siteData) {
      return res.status(404).json({
        success: false,
        message: `Site ${siteName} not found`,
        availableSites: Object.keys(SITE_KPI_DATA)
      });
    }

    res.json({
      success: true,
      data: {
        siteName,
        basicKpis: siteData,
        metadata: {
          lastUpdated: new Date().toISOString(),
          dataSource: 'mock'
        }
      }
    });
  });

  // Import et utilisation des routes KPIs étendus
  const extendedKpisRoutes = await import('./routes/extendedKpis.js');
  app.use('/api/extended-kpis', extendedKpisRoutes.default);
  
  // Import de l'intégration n8n
  const n8nIntegrationRoutes = await import('./routes/n8n-integration.js');
  app.use('/api/n8n', n8nIntegrationRoutes.default);
  
  // Import de l'intégration n8n simplifiée
  const n8nSimpleRoutes = await import('./routes/n8n-simple.js');
  app.use('/api/n8n-simple', n8nSimpleRoutes.default);
  
  // Import de l'intégration n8n working
  const n8nWorkingRoutes = await import('./routes/n8n-working.js');
  app.use('/api/n8n-working', n8nWorkingRoutes.default);
  
  // Import des endpoints de test n8n (avant les autres routes)
  const testN8nRoutes = await import('./api/test-n8n-trigger.js');
  app.use('/api', testN8nRoutes.default);
  
  // Import de l'endpoint d'exploration Google Sheets
  const exploreGoogleSheetRoutes = await import('./api/explore-google-sheet.js');
  app.use('/api/explore-google-sheet', exploreGoogleSheetRoutes.default);

  const httpServer = createServer(app);
  
  // Setup WebSocket for real-time alerts
  setupWebSocket(httpServer, storage);
  
  // Setup alert checker that runs every 10 minutes
  setInterval(async () => {
    try {
      await storage.checkAlerts();
    } catch (error) {
      console.error('Alert check failed:', error);
    }
  }, 10 * 60 * 1000); // 10 minutes

  return httpServer;
}
