export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  context?: KpiAnalysisContext;
}

export interface KpiAnalysisContext {
  role: 'CEO' | 'Director' | 'Activity' | 'ROP' | 'Supervisor';
  hierarchyPath: {
    site?: { id: number; name: string };
    activity?: { id: number; name: string };
    team?: { id: number; name: string };
    supervisor?: { id: number; name: string };
  };
  period: 'M-1' | 'M' | 'YTD';
  kpiData: KpiDataPoint[];
  performanceIndicators: PerformanceIndicator[];
}

export interface KpiDataPoint {
  kpi: string;
  value: string | number;
  trend?: string;
  target?: string | number;
  status: 'good' | 'warning' | 'critical';
  category: 'Finance' | 'Production' | 'RH' | 'Quality' | 'Télévente';
}

export interface PerformanceIndicator {
  metric: string;
  current: number;
  previous: number;
  change: number;
  changePercent: number;
  threshold?: number;
}

export interface AiResponse {
  content: string;
  suggestedFilters?: FilterSuggestion[];
  actionItems?: ActionItem[];
  visualData?: VisualData[];
}

export interface FilterSuggestion {
  type: 'site' | 'activity' | 'team' | 'supervisor' | 'period';
  value: number | string;
  label: string;
  reason: string;
}

export interface ActionItem {
  priority: 'high' | 'medium' | 'low';
  action: string;
  impact: string;
  timeframe: string;
}

export interface VisualData {
  type: 'table' | 'list' | 'metric';
  title: string;
  data: any[];
}

export interface AiContextProvider {
  role: KpiAnalysisContext['role'];
  kpiData: KpiDataPoint[];
  performanceData: PerformanceIndicator[];
  hierarchyPath: KpiAnalysisContext['hierarchyPath'];
  period: KpiAnalysisContext['period'];
}

export interface SmartAiAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onFilterSuggested?: (filter: FilterSuggestion) => void;
  aiEnabled?: boolean;
}