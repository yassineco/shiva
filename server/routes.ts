import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertKpiDataSchema, insertAlertRuleSchema } from "@shared/schema";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { setupWebSocket } from "./websocket";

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

  // KPI Glossary endpoint
  app.get("/api/kpi/glossary", async (req: Request, res: Response) => {
    try {
      const glossary = await storage.getKpiGlossary();
      res.json(glossary);
    } catch (error) {
      console.error('Error fetching KPI glossary:', error);
      res.status(500).json({ error: 'Failed to fetch KPI glossary' });
    }
  });

  // KPI timeseries endpoint
  app.get("/api/kpi/timeseries", authenticateToken, async (req, res) => {
    try {
      const { category, site, program, interval } = req.query;
      
      if (!category) {
        return res.status(400).json({ message: 'Category parameter is required' });
      }

      if (!["Finance", "Production", "RH"].includes(category as string)) {
        return res.status(400).json({ message: 'Invalid category. Must be Finance, Production, or RH' });
      }

      const validIntervals = ['day', 'week', 'month'];
      if (interval && !validIntervals.includes(interval as string)) {
        return res.status(400).json({ message: 'Invalid interval. Must be day, week, or month' });
      }

      const filters: any = {
        category: category as "Finance" | "Production" | "RH"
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
