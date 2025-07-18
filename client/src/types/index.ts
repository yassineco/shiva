export * from '@shared/schema';

export interface AuthUser {
  id: number;
  username: string;
  role: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export interface DashboardSummary {
  metrics: KpiMetrics;
  sitePerformance: SitePerformance[];
  alertCount: number;
  recentAlerts: AlertWithDetails[];
}

export interface ChartDataPoint {
  date: string;
  aht: number;
  occupancy: number;
  qaScore: number;
  costPerContact: number;
  margin: number;
  csat: number;
}

export interface WebSocketEvents {
  connect: () => void;
  disconnect: () => void;
  newAlerts: (alerts: AlertWithDetails[]) => void;
  alertCount: (count: number) => void;
  kpiUpdate: (metrics: KpiMetrics) => void;
  alertAcknowledged: (alertId: number) => void;
  error: (message: string) => void;
}
