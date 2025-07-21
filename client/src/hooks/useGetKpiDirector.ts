import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

export interface DirectorKpiFilters {
  site: string;
  period: string;
}

export interface DirectorKpiData {
  finance: {
    revenue: {
      current: number;
      forecast: number;
      trend: Array<{
        month: string;
        actual: number;
        forecast: number;
      }>;
    };
    completion: {
      rate: number;
      target: number;
    };
    margin: {
      sites: Array<{
        site: string;
        margin: number;
      }>;
    };
    staffing: {
      ratio: number;
      availability: number;
      productionLoss: number;
    };
  };
  hr: {
    turnover: {
      data: Array<{
        month: string;
        voluntary: number;
        involuntary: number;
      }>;
    };
    absenteeism: {
      rate: number;
      trend: Array<{
        week: string;
        rate: number;
      }>;
    };
  };
  quality: {
    csat: {
      score: number;
      target: number;
    };
    reit: {
      score: number;
      target: number;
    };
    benchmark: Array<{
      period: string;
      csat: number;
      reit: number;
    }>;
    bonusMalus: Array<{
      activity: string;
      score: number;
      bonus: number;
    }>;
  };
  televente: {
    caByActivity: Array<{
      activity: string;
      ca: number;
    }>;
    leadRoi: {
      spending: Array<{
        month: string;
        leads: number;
        ca: number;
      }>;
    };
    conversion: {
      rate: number;
      target: number;
    };
  };
  copc: {
    radar: Array<{
      dimension: string;
      score: number;
    }>;
    compliance: {
      level: string;
      color: string;
    };
  };
}

export function useGetKpiDirector(filters: DirectorKpiFilters) {
  return useQuery<DirectorKpiData>({
    queryKey: ['director-kpis', filters.site, filters.period],
    queryFn: async () => {
      // For now, return simulated data as the API is not yet implemented
      // This will be replaced with actual API call: 
      // return apiRequest(`/api/director/kpis?site=${filters.site}&period=${filters.period}`);
      
      return {
        finance: {
          revenue: {
            current: 2850000,
            forecast: 2700000,
            trend: [
              { month: 'Jan', actual: 2400000, forecast: 2500000 },
              { month: 'Fév', actual: 2650000, forecast: 2600000 },
              { month: 'Mar', actual: 2850000, forecast: 2700000 }
            ]
          },
          completion: { rate: 85.4, target: 90 },
          margin: {
            sites: [
              { site: 'Palmier', margin: 32.1 },
              { site: 'Marina', margin: 28.7 },
              { site: 'Maarif', margin: 35.2 }
            ]
          },
          staffing: {
            ratio: 1.12,
            availability: 78.3,
            productionLoss: 12.4
          }
        },
        hr: {
          turnover: {
            data: [
              { month: 'Jan', voluntary: 8.2, involuntary: 3.1 },
              { month: 'Fév', voluntary: 9.8, involuntary: 2.7 },
              { month: 'Mar', voluntary: 7.4, involuntary: 3.3 }
            ]
          },
          absenteeism: {
            rate: 6.8,
            trend: [
              { week: 'S1', rate: 7.2 },
              { week: 'S2', rate: 6.5 },
              { week: 'S3', rate: 6.8 },
              { week: 'S4', rate: 6.4 }
            ]
          }
        },
        quality: {
          csat: { score: 87.3, target: 85 },
          reit: { score: 92.1, target: 90 },
          benchmark: [
            { period: 'M-2', csat: 85.2, reit: 89.8 },
            { period: 'M-1', csat: 86.1, reit: 91.2 },
            { period: 'M', csat: 87.3, reit: 92.1 }
          ],
          bonusMalus: [
            { activity: 'Support Tech', score: 95, bonus: 150 },
            { activity: 'Vente', score: 88, bonus: 80 },
            { activity: 'Relation Client', score: 92, bonus: 120 }
          ]
        },
        televente: {
          caByActivity: [
            { activity: 'Outbound', ca: 450000 },
            { activity: 'Inbound', ca: 280000 },
            { activity: 'Cross-sell', ca: 320000 }
          ],
          leadRoi: {
            spending: [
              { month: 'Jan', leads: 45000, ca: 380000 },
              { month: 'Fév', leads: 52000, ca: 420000 },
              { month: 'Mar', leads: 48000, ca: 450000 }
            ]
          },
          conversion: { rate: 23.7, target: 25 }
        },
        copc: {
          radar: [
            { dimension: 'Leadership', score: 85 },
            { dimension: 'Planning', score: 78 },
            { dimension: 'Management', score: 82 },
            { dimension: 'People', score: 89 },
            { dimension: 'Process', score: 76 },
            { dimension: 'Technology', score: 88 },
            { dimension: 'Environment', score: 84 },
            { dimension: 'Continuous Improvement', score: 79 }
          ],
          compliance: { level: 'Conformite', color: '#10B981' }
        }
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000    // 30 minutes
  });
}

// Utility functions for data analysis
export function calculateTrend(data: Array<{ value: number }>) {
  if (data.length < 2) return 0;
  const latest = data[data.length - 1].value;
  const previous = data[data.length - 2].value;
  return ((latest - previous) / previous) * 100;
}

export function getPerformanceStatus(current: number, target: number) {
  const ratio = current / target;
  if (ratio >= 1.05) return 'excellent';
  if (ratio >= 0.95) return 'good';
  if (ratio >= 0.85) return 'warning';
  return 'critical';
}

export function formatKpiValue(value: number, unit: string) {
  switch (unit) {
    case 'percentage':
      return `${value.toFixed(1)}%`;
    case 'currency':
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0,
      }).format(value);
    case 'seconds':
      const minutes = Math.floor(value / 60);
      const seconds = Math.floor(value % 60);
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    case 'count':
      return Math.round(value).toString();
    default:
      return value.toString();
  }
}