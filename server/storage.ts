import { 
  users, sites, programs, kpiData, alertRules, triggeredAlerts,
  type User, type InsertUser, type Site, type InsertSite,
  type Program, type InsertProgram, type KpiData, type InsertKpiData,
  type AlertRule, type InsertAlertRule, type TriggeredAlert, type InsertTriggeredAlert,
  type KpiMetrics, type SitePerformance, type AlertWithDetails
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Site methods
  getAllSites(): Promise<Site[]>;
  getSite(id: number): Promise<Site | undefined>;
  createSite(site: InsertSite): Promise<Site>;

  // Program methods
  getAllPrograms(): Promise<Program[]>;
  getProgram(id: number): Promise<Program | undefined>;
  createProgram(program: InsertProgram): Promise<Program>;

  // KPI methods
  getKpiData(filters: {
    siteId?: number;
    programId?: number;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<KpiData[]>;
  createKpiData(kpi: InsertKpiData): Promise<KpiData>;
  getKpiMetrics(siteId?: number, programId?: number): Promise<KpiMetrics>;
  getSitePerformance(): Promise<SitePerformance[]>;

  // Alert methods
  getAllAlertRules(): Promise<AlertRule[]>;
  createAlertRule(rule: InsertAlertRule): Promise<AlertRule>;
  getTriggeredAlerts(limit?: number): Promise<AlertWithDetails[]>;
  createTriggeredAlert(alert: InsertTriggeredAlert): Promise<TriggeredAlert>;
  acknowledgeAlert(alertId: number, userId: number): Promise<void>;
  checkAlerts(): Promise<TriggeredAlert[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private sites: Map<number, Site>;
  private programs: Map<number, Program>;
  private kpiData: Map<number, KpiData>;
  private alertRules: Map<number, AlertRule>;
  private triggeredAlerts: Map<number, TriggeredAlert>;
  private currentUserId: number;
  private currentSiteId: number;
  private currentProgramId: number;
  private currentKpiId: number;
  private currentAlertRuleId: number;
  private currentTriggeredAlertId: number;

  constructor() {
    this.users = new Map();
    this.sites = new Map();
    this.programs = new Map();
    this.kpiData = new Map();
    this.alertRules = new Map();
    this.triggeredAlerts = new Map();
    
    this.currentUserId = 1;
    this.currentSiteId = 1;
    this.currentProgramId = 1;
    this.currentKpiId = 1;
    this.currentAlertRuleId = 1;
    this.currentTriggeredAlertId = 1;

    this.seedInitialData();
  }

  private seedInitialData() {
    // Create default admin user
    const admin: User = {
      id: this.currentUserId++,
      username: "admin",
      password: "admin123", // In production, this would be hashed
      role: "admin",
      createdAt: new Date(),
    };
    this.users.set(admin.id, admin);

    // Create sites
    const siteNames = ["Palmier", "Marina", "Maarif"];
    siteNames.forEach(name => {
      const site: Site = {
        id: this.currentSiteId++,
        name,
        location: `${name} Location`,
        isActive: true,
        createdAt: new Date(),
      };
      this.sites.set(site.id, site);
    });

    // Create programs
    const programNames = ["Service Support", "Technical Support", "Sales", "Customer Care", "Back Office", "Quality Assurance"];
    programNames.forEach(name => {
      const program: Program = {
        id: this.currentProgramId++,
        name,
        description: `${name} program`,
        isActive: true,
        createdAt: new Date(),
      };
      this.programs.set(program.id, program);
    });

    // Generate sample KPI data for the last 30 days
    const now = new Date();
    for (let day = 0; day < 30; day++) {
      const date = new Date(now);
      date.setDate(date.getDate() - day);
      
      this.sites.forEach(site => {
        this.programs.forEach(program => {
          const kpi: KpiData = {
            id: this.currentKpiId++,
            siteId: site.id,
            programId: program.id,
            date,
            aht: (Math.random() * 180 + 180).toFixed(2), // 3-6 minutes in seconds
            occupancy: (Math.random() * 20 + 75).toFixed(2), // 75-95%
            qaScore: (Math.random() * 10 + 85).toFixed(2), // 85-95%
            costPerContact: (Math.random() * 2 + 2.5).toFixed(2), // $2.50-$4.50
            margin: (Math.random() * 15 + 15).toFixed(2), // 15-30%
            csat: (Math.random() * 1 + 4).toFixed(2), // 4-5
            createdAt: new Date(),
          };
          this.kpiData.set(kpi.id, kpi);
        });
      });
    }

    // Create some alert rules
    const alertRule1: AlertRule = {
      id: this.currentAlertRuleId++,
      name: "High AHT Alert",
      kpiType: "aht",
      thresholdType: "upper",
      thresholdValue: "300", // 5 minutes
      siteId: null,
      programId: null,
      isActive: true,
      createdAt: new Date(),
    };
    this.alertRules.set(alertRule1.id, alertRule1);

    const alertRule2: AlertRule = {
      id: this.currentAlertRuleId++,
      name: "Low Occupancy Alert",
      kpiType: "occupancy",
      thresholdType: "lower",
      thresholdValue: "80",
      siteId: null,
      programId: null,
      isActive: true,
      createdAt: new Date(),
    };
    this.alertRules.set(alertRule2.id, alertRule2);
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      ...insertUser,
      id: this.currentUserId++,
      role: insertUser.role || "admin",
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async getAllSites(): Promise<Site[]> {
    return Array.from(this.sites.values()).filter(site => site.isActive);
  }

  async getSite(id: number): Promise<Site | undefined> {
    return this.sites.get(id);
  }

  async createSite(insertSite: InsertSite): Promise<Site> {
    const site: Site = {
      ...insertSite,
      id: this.currentSiteId++,
      location: insertSite.location || null,
      isActive: insertSite.isActive ?? true,
      createdAt: new Date(),
    };
    this.sites.set(site.id, site);
    return site;
  }

  async getAllPrograms(): Promise<Program[]> {
    return Array.from(this.programs.values()).filter(program => program.isActive);
  }

  async getProgram(id: number): Promise<Program | undefined> {
    return this.programs.get(id);
  }

  async createProgram(insertProgram: InsertProgram): Promise<Program> {
    const program: Program = {
      ...insertProgram,
      id: this.currentProgramId++,
      description: insertProgram.description || null,
      isActive: insertProgram.isActive ?? true,
      createdAt: new Date(),
    };
    this.programs.set(program.id, program);
    return program;
  }

  async getKpiData(filters: {
    siteId?: number;
    programId?: number;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<KpiData[]> {
    let data = Array.from(this.kpiData.values());

    if (filters.siteId) {
      data = data.filter(kpi => kpi.siteId === filters.siteId);
    }

    if (filters.programId) {
      data = data.filter(kpi => kpi.programId === filters.programId);
    }

    if (filters.dateFrom) {
      data = data.filter(kpi => new Date(kpi.date) >= filters.dateFrom!);
    }

    if (filters.dateTo) {
      data = data.filter(kpi => new Date(kpi.date) <= filters.dateTo!);
    }

    return data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createKpiData(insertKpi: InsertKpiData): Promise<KpiData> {
    const kpi: KpiData = {
      ...insertKpi,
      id: this.currentKpiId++,
      siteId: insertKpi.siteId || null,
      programId: insertKpi.programId || null,
      aht: insertKpi.aht || null,
      occupancy: insertKpi.occupancy || null,
      qaScore: insertKpi.qaScore || null,
      costPerContact: insertKpi.costPerContact || null,
      margin: insertKpi.margin || null,
      csat: insertKpi.csat || null,
      createdAt: new Date(),
    };
    this.kpiData.set(kpi.id, kpi);
    return kpi;
  }

  async getKpiMetrics(siteId?: number, programId?: number): Promise<KpiMetrics> {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const todayData = await this.getKpiData({
      siteId,
      programId,
      dateFrom: yesterday,
      dateTo: today,
    });

    const weekAgoData = await this.getKpiData({
      siteId,
      programId,
      dateFrom: weekAgo,
      dateTo: yesterday,
    });

    const calculateAverage = (data: KpiData[], field: keyof KpiData) => {
      if (data.length === 0) return 0;
      const sum = data.reduce((acc, item) => {
        const value = item[field];
        return acc + (typeof value === 'string' ? parseFloat(value) : 0);
      }, 0);
      return sum / data.length;
    };

    const formatChange = (current: number, previous: number) => {
      if (previous === 0) return "+0.0%";
      const change = ((current - previous) / previous) * 100;
      return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
    };

    const todayAht = calculateAverage(todayData, 'aht');
    const weekAgoAht = calculateAverage(weekAgoData, 'aht');
    const todayOccupancy = calculateAverage(todayData, 'occupancy');
    const weekAgoOccupancy = calculateAverage(weekAgoData, 'occupancy');
    const todayQaScore = calculateAverage(todayData, 'qaScore');
    const weekAgoQaScore = calculateAverage(weekAgoData, 'qaScore');
    const todayCostPerContact = calculateAverage(todayData, 'costPerContact');
    const weekAgoCostPerContact = calculateAverage(weekAgoData, 'costPerContact');
    const todayMargin = calculateAverage(todayData, 'margin');
    const weekAgoMargin = calculateAverage(weekAgoData, 'margin');
    const todayCsat = calculateAverage(todayData, 'csat');
    const weekAgoCsat = calculateAverage(weekAgoData, 'csat');

    return {
      aht: {
        value: `${Math.floor(todayAht / 60)}:${String(Math.floor(todayAht % 60)).padStart(2, '0')}`,
        change: formatChange(todayAht, weekAgoAht),
      },
      occupancy: {
        value: `${todayOccupancy.toFixed(1)}%`,
        change: formatChange(todayOccupancy, weekAgoOccupancy),
      },
      qaScore: {
        value: `${todayQaScore.toFixed(1)}%`,
        change: formatChange(todayQaScore, weekAgoQaScore),
      },
      costPerContact: {
        value: `$${todayCostPerContact.toFixed(2)}`,
        change: formatChange(todayCostPerContact, weekAgoCostPerContact),
      },
      margin: {
        value: `${todayMargin.toFixed(1)}%`,
        change: formatChange(todayMargin, weekAgoMargin),
      },
      csat: {
        value: `${todayCsat.toFixed(1)}/5`,
        change: formatChange(todayCsat, weekAgoCsat),
      },
    };
  }

  async getSitePerformance(): Promise<SitePerformance[]> {
    const sites = await this.getAllSites();
    const performance: SitePerformance[] = [];

    for (const site of sites) {
      const kpiData = await this.getKpiData({
        siteId: site.id,
        dateFrom: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
      });

      if (kpiData.length > 0) {
        const avgAht = kpiData.reduce((sum, kpi) => sum + parseFloat(kpi.aht || '0'), 0) / kpiData.length;
        const avgOccupancy = kpiData.reduce((sum, kpi) => sum + parseFloat(kpi.occupancy || '0'), 0) / kpiData.length;
        const avgQaScore = kpiData.reduce((sum, kpi) => sum + parseFloat(kpi.qaScore || '0'), 0) / kpiData.length;

        // Determine status based on thresholds
        let status: 'optimal' | 'alert' | 'warning' = 'optimal';
        if (avgAht > 300 || avgOccupancy < 80 || avgQaScore < 90) {
          status = 'alert';
        } else if (avgAht > 270 || avgOccupancy < 85 || avgQaScore < 92) {
          status = 'warning';
        }

        performance.push({
          id: site.id,
          name: site.name,
          status,
          aht: `${Math.floor(avgAht / 60)}:${String(Math.floor(avgAht % 60)).padStart(2, '0')}`,
          occupancy: `${avgOccupancy.toFixed(1)}%`,
          qaScore: `${avgQaScore.toFixed(1)}%`,
        });
      }
    }

    return performance;
  }

  async getAllAlertRules(): Promise<AlertRule[]> {
    return Array.from(this.alertRules.values()).filter(rule => rule.isActive);
  }

  async createAlertRule(insertRule: InsertAlertRule): Promise<AlertRule> {
    const rule: AlertRule = {
      ...insertRule,
      id: this.currentAlertRuleId++,
      siteId: insertRule.siteId || null,
      programId: insertRule.programId || null,
      isActive: insertRule.isActive ?? true,
      createdAt: new Date(),
    };
    this.alertRules.set(rule.id, rule);
    return rule;
  }

  async getTriggeredAlerts(limit = 50): Promise<AlertWithDetails[]> {
    const alerts = Array.from(this.triggeredAlerts.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, limit);

    const alertsWithDetails: AlertWithDetails[] = [];

    for (const alert of alerts) {
      const alertRule = this.alertRules.get(alert.alertRuleId!);
      const kpiData = alert.kpiDataId ? this.kpiData.get(alert.kpiDataId) : undefined;
      const site = kpiData?.siteId ? this.sites.get(kpiData.siteId) : undefined;
      const program = kpiData?.programId ? this.programs.get(kpiData.programId) : undefined;

      alertsWithDetails.push({
        ...alert,
        alertRule: alertRule!,
        kpiData,
        site,
        program,
      });
    }

    return alertsWithDetails;
  }

  async createTriggeredAlert(insertAlert: InsertTriggeredAlert): Promise<TriggeredAlert> {
    const alert: TriggeredAlert = {
      ...insertAlert,
      id: this.currentTriggeredAlertId++,
      alertRuleId: insertAlert.alertRuleId || null,
      kpiDataId: insertAlert.kpiDataId || null,
      isAcknowledged: insertAlert.isAcknowledged ?? false,
      acknowledgedBy: insertAlert.acknowledgedBy || null,
      acknowledgedAt: null,
      createdAt: new Date(),
    };
    this.triggeredAlerts.set(alert.id, alert);
    return alert;
  }

  async acknowledgeAlert(alertId: number, userId: number): Promise<void> {
    const alert = this.triggeredAlerts.get(alertId);
    if (alert) {
      alert.isAcknowledged = true;
      alert.acknowledgedBy = userId;
      alert.acknowledgedAt = new Date();
      this.triggeredAlerts.set(alertId, alert);
    }
  }

  async checkAlerts(): Promise<TriggeredAlert[]> {
    const rules = await this.getAllAlertRules();
    const newAlerts: TriggeredAlert[] = [];
    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);

    for (const rule of rules) {
      const kpiData = await this.getKpiData({
        siteId: rule.siteId || undefined,
        programId: rule.programId || undefined,
        dateFrom: fiveMinutesAgo,
        dateTo: now,
      });

      for (const kpi of kpiData) {
        const kpiValue = parseFloat(kpi[rule.kpiType as keyof KpiData] as string || '0');
        const thresholdValue = parseFloat(rule.thresholdValue);

        let triggered = false;
        if (rule.thresholdType === 'upper' && kpiValue > thresholdValue) {
          triggered = true;
        } else if (rule.thresholdType === 'lower' && kpiValue < thresholdValue) {
          triggered = true;
        }

        if (triggered) {
          // Check if we already have a recent alert for this rule and KPI data
          const recentAlerts = Array.from(this.triggeredAlerts.values()).filter(
            alert => 
              alert.alertRuleId === rule.id &&
              alert.kpiDataId === kpi.id &&
              new Date(alert.createdAt!).getTime() > now.getTime() - 60 * 60 * 1000 // Last hour
          );

          if (recentAlerts.length === 0) {
            const alertLevel = rule.kpiType === 'aht' && rule.thresholdType === 'upper' ? 'error' : 'warning';
            const site = kpi.siteId ? this.sites.get(kpi.siteId) : undefined;
            const program = kpi.programId ? this.programs.get(kpi.programId) : undefined;
            
            const message = `${rule.name}: ${site?.name || 'All Sites'} - ${program?.name || 'All Programs'} - ${rule.kpiType.toUpperCase()}: ${kpiValue} (Threshold: ${thresholdValue})`;

            const newAlert = await this.createTriggeredAlert({
              alertRuleId: rule.id,
              kpiDataId: kpi.id,
              alertLevel,
              message,
              isAcknowledged: false,
            });

            newAlerts.push(newAlert);
          }
        }
      }
    }

    return newAlerts;
  }
}

export const storage = new MemStorage();
