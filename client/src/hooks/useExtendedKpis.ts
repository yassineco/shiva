// Hook pour récupérer et utiliser les KPIs étendus
import { useQuery } from '@tanstack/react-query';
import { ExtendedKpiData } from '../components/kpi/ExtendedKpiCard';
import { KPI_DEFINITIONS } from '../../../server/db/kpi-definitions';

interface ExtendedKpiResponse {
  success: boolean;
  data: any[];
  count: number;
  definitions: any[];
}

interface ExtendedKpiSummaryResponse {
  success: boolean;
  summary: {
    finance: any;
    rh: any;
    production: any;
    qualite: any;
  };
  period: string;
  categories: any;
}

export function useExtendedKpis(params?: {
  siteId?: number;
  programId?: number;
  category?: string;
  startDate?: string;
  endDate?: string;
  latest?: boolean;
}) {
  const queryParams = new URLSearchParams();
  
  if (params?.siteId) queryParams.append('siteId', params.siteId.toString());
  if (params?.programId) queryParams.append('programId', params.programId.toString());
  if (params?.category) queryParams.append('category', params.category);
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);
  if (params?.latest) queryParams.append('latest', 'true');

  return useQuery<ExtendedKpiResponse>({
    queryKey: ['/api/extended-kpis', params],
    queryFn: async () => {
      const response = await fetch(`/api/extended-kpis?${queryParams}`);
      if (!response.ok) {
        throw new Error('Failed to fetch extended KPIs');
      }
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useExtendedKpiSummary(params?: {
  siteId?: number;
  days?: number;
}) {
  const queryParams = new URLSearchParams();
  
  if (params?.siteId) queryParams.append('siteId', params.siteId.toString());
  if (params?.days) queryParams.append('days', params.days.toString());

  return useQuery<ExtendedKpiSummaryResponse>({
    queryKey: ['/api/extended-kpis/summary', params],
    queryFn: async () => {
      const response = await fetch(`/api/extended-kpis/summary?${queryParams}`);
      if (!response.ok) {
        throw new Error('Failed to fetch KPI summary');
      }
      return response.json();
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useKpiDefinitions(category?: string) {
  const queryParams = new URLSearchParams();
  if (category) queryParams.append('category', category);

  return useQuery({
    queryKey: ['/api/extended-kpis/definitions', category],
    queryFn: async () => {
      const response = await fetch(`/api/extended-kpis/definitions?${queryParams}`);
      if (!response.ok) {
        throw new Error('Failed to fetch KPI definitions');
      }
      return response.json();
    },
    staleTime: 60 * 60 * 1000, // 1 hour - definitions don't change often
  });
}

// Fonction utilitaire pour transformer les données API en format ExtendedKpiData
export function transformApiDataToKpiCards(
  apiData: any[], 
  definitions: any[] = []
): ExtendedKpiData[] {
  const kpiCards: ExtendedKpiData[] = [];
  
  apiData.forEach(record => {
    // Traiter chaque KPI non-null dans l'enregistrement
    Object.keys(record).forEach(key => {
      if (record[key] !== null && 
          !['id', 'siteId', 'programId', 'date', 'category', 'siteName', 'programName'].includes(key)) {
        
        const definition = definitions.find(def => def.name === key);
        
        kpiCards.push({
          name: definition?.explanation || key.replace(/_/g, ' ').toUpperCase(),
          value: parseFloat(record[key]),
          unit: definition?.unit || '',
          category: record.category,
          explanation: definition?.explanation,
          trend: Math.random() > 0.5 ? 'up' : 'down', // Simulé - à remplacer par logique réelle
          trendValue: (Math.random() - 0.5) * 5, // Simulé
          status: parseFloat(record[key]) > 50 ? 'good' : 'warning' // Logique simplifiée
        });
      }
    });
  });
  
  return kpiCards;
}

// Hook combiné pour obtenir des KPIs formatés avec définitions
export function useFormattedExtendedKpis(params?: {
  siteId?: number;
  category?: string;
  latest?: boolean;
}) {
  const { data: kpiData, isLoading: kpiLoading, error: kpiError } = useExtendedKpis({
    ...params,
    latest: true
  });
  
  const { data: definitionsData, isLoading: defsLoading } = useKpiDefinitions(params?.category);
  
  const formattedKpis = kpiData && definitionsData ? 
    transformApiDataToKpiCards(kpiData.data, definitionsData.definitions) : [];
  
  return {
    data: formattedKpis,
    isLoading: kpiLoading || defsLoading,
    error: kpiError,
    raw: kpiData
  };
}