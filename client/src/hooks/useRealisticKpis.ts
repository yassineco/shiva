import { useQuery } from '@tanstack/react-query';

// Hook pour récupérer les données CEO réalistes
export function useRealisticCeoKpis(period?: string, siteId?: string) {
  return useQuery({
    queryKey: ['/api/kpis/realistic-ceo', period, siteId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (period) params.append('period', period);
      if (siteId) params.append('siteId', siteId);
      
      const response = await fetch(`/api/kpis/realistic-ceo?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch realistic CEO KPIs');
      }
      return response.json();
    }
  });
}

// Hook pour récupérer les données Directeur réalistes  
export function useRealisticDirectorKpis(period?: string, siteId?: string, activityId?: string) {
  return useQuery({
    queryKey: ['/api/kpis/realistic-director', period, siteId, activityId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (period) params.append('period', period);
      if (siteId) params.append('siteId', siteId);
      if (activityId) params.append('activityId', activityId);
      
      const response = await fetch(`/api/kpis/realistic-director?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch realistic Director KPIs');
      }
      return response.json();
    }
  });
}

// Hook pour récupérer le mapping d'activité
export function useActivityMapping(bu?: string, secteur?: string, operation?: string) {
  return useQuery({
    queryKey: ['/api/mapping/activity-overview', bu, secteur, operation],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (bu) params.append('bu', bu);
      if (secteur) params.append('secteur', secteur);
      if (operation) params.append('operation', operation);
      
      const response = await fetch(`/api/mapping/activity-overview?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch activity mapping');
      }
      return response.json();
    }
  });
}

// Types pour les données réalistes
export interface RealisticCeoData {
  globalRevenue: number;
  consolidatedMargin: number;
  totalHeadcount: number;
  averageSatisfaction: number;
  topSites: Array<{
    site: string;
    performance: number;
    revenue: number;
    margin: number;
    headcount: number;
    satisfaction: number;
    trend: string;
    managementRatio: {
      current: number;
      lastYear: number;
      change: number;
      trend: string;
    };
  }>;
  copcRadar: Record<string, number>;
  activeMappings: {
    totalJobcodes: number;
    totalOperations: number;
    busList: string[];
    secteurs: string[];
  };
}

export interface RealisticDirectorData {
  profitPerFte: number;
  occupancy: number;
  absence: number;
  marginByActivity: Array<{
    activity: string;
    margin: number;
    volume: number;
    target: number;
    secteur: string;
    type_facturation: string;
    jobcodes: string[];
    managementRatio: {
      current: number;
      lastYear: number;
      change: number;
      trend: string;
    };
    headcount: {
      managers: number;
      agents: number;
    };
    subActivities?: Array<{
      name: string;
      kpis: Record<string, {
        current: number | null;
        target: number | null;
        status: string;
      }>;
    }>;
  }>;
  realMapping: {
    selectedBU: string;
    availableOperations: string[];
    totalJobcodes: number;
  };
}

export interface ActivityMappingData {
  sites: Array<{
    id: number;
    name: string;
    activities: string[];
    totalActivities: number;
    primarySector: string;
    jobcodes: string[];
    sectors: string[];
  }>;
  totalJobcodes: number;
  authentic_mapping: boolean;
  lastUpdated: string;
  bus: Array<{
    name: string;
    jobcodes: Array<{
      jobcode: string;
      jobcode_lib: string;
      operation: string;
      bu: string;
      secteur: string;
      type_activite: string;
    }>;
    secteurs: string[];
  }>;
}

// Hook pour récupérer les activités authentiques par site - Optimisé
export function useAuthenticActivitiesBySite(siteId?: number) {
  return useQuery({
    queryKey: ['/api/activities/authentic', siteId],
    queryFn: async () => {
      if (!siteId) return [];
      
      const response = await fetch(`/api/activities/authentic/${siteId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch authentic activities');
      }
      
      return response.json();
    },
    enabled: !!siteId,
    staleTime: 5 * 60 * 1000 // Cache pendant 5 minutes
  });
}