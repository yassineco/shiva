export interface KpiContext {
  role: "CEO" | "Director" | "Activity" | "ROP" | "Supervisor";
  siteId?: number;
  activityId?: number;
  teamId?: number;
  supervisorId?: number;
  period: "M-1" | "M" | "YTD";
}

export interface Team {
  id: number;
  name: string;
  siteId: number;
  activityId: number;
  supervisorId: number;
  isActive: boolean;
}

export interface Supervisor {
  id: number;
  name: string;
  email: string;
  teamId: number;
  isActive: boolean;
}

export interface Activity {
  id: number;
  name: string;
  description: string;
  siteId: number;
  isActive: boolean;
}

export interface HierarchyPath {
  ceo?: string;
  site?: { id: number; name: string };
  activity?: { id: number; name: string };
  team?: { id: number; name: string };
  supervisor?: { id: number; name: string };
}

export interface RoleKpiData {
  CEO: {
    globalRevenue: number;
    consolidatedMargin: number;
    topSites: Array<{ site: string; performance: number }>;
    roi: number;
    copcRadar: Record<string, number>;
  };
  Director: {
    profitPerFte: number;
    occupancy: number;
    absence: number;
    marginByActivity: Array<{ activity: string; margin: number }>;
  };
  Activity: {
    queueMetrics: Array<{ queue: string; waiting: number; sla: number }>;
    csat: number;
    productivityPerHour: number;
    sla: number;
    shrinkage: number;
  };
  ROP: {
    activeAgents: number;
    averageHandleTime: number;
    realTimeAlerts: Array<{ type: string; message: string; severity: "low" | "medium" | "high" }>;
    callsInQueue: number;
  };
  Supervisor: {
    processingRate: number;
    errorRate: number;
    complaints: number;
    teamQualityRate: number;
    individualMetrics: Array<{ agent: string; performance: number }>;
  };
}