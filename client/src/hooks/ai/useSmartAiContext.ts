import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { KpiAnalysisContext, KpiDataPoint, PerformanceIndicator, AiContextProvider } from '../../../shared/types/ai';
import { KpiContext } from '../../types/hierarchy';

interface UseSmartAiContextProps {
  role: KpiContext['role'];
  context: KpiContext;
  currentPageData?: any; // Données du dashboard actuel
}

export function useSmartAiContext({ role, context, currentPageData }: UseSmartAiContextProps): AiContextProvider {
  // Récupération des données des sites pour le contexte hiérarchique
  const { data: sites } = useQuery({
    queryKey: ['/api/sites'],
    enabled: !!context?.siteId
  });

  // Récupération des activités
  const { data: activities } = useQuery({
    queryKey: ['/api/activities', context?.siteId],
    enabled: !!context?.siteId
  });

  // Récupération des équipes
  const { data: teams } = useQuery({
    queryKey: ['/api/teams', context?.activityId],
    enabled: !!context?.activityId
  });

  // Récupération des superviseurs
  const { data: supervisors } = useQuery({
    queryKey: ['/api/supervisors', context?.teamId],
    enabled: !!context?.teamId
  });

  // Récupération des KPIs selon le rôle
  const { data: roleKpiData } = useQuery({
    queryKey: [`/api/kpis/${role?.toLowerCase() || 'default'}`, context],
    enabled: !!role
  });

  // Construction du chemin hiérarchique
  const hierarchyPath = useMemo(() => {
    const path: KpiAnalysisContext['hierarchyPath'] = {};
    
    if (context?.siteId && sites && Array.isArray(sites)) {
      const site = sites.find((s: any) => s.id === context.siteId);
      if (site) path.site = { id: site.id, name: site.name };
    }
    
    if (context?.activityId && activities && Array.isArray(activities)) {
      const activity = activities.find((a: any) => a.id === context.activityId);
      if (activity) path.activity = { id: activity.id, name: activity.name };
    }
    
    if (context?.teamId && teams && Array.isArray(teams)) {
      const team = teams.find((t: any) => t.id === context.teamId);
      if (team) path.team = { id: team.id, name: team.name };
    }
    
    if (context?.supervisorId && supervisors && Array.isArray(supervisors)) {
      const supervisor = supervisors.find((s: any) => s.id === context.supervisorId);
      if (supervisor) path.supervisor = { id: supervisor.id, name: supervisor.name };
    }
    
    return path;
  }, [context, sites, activities, teams, supervisors]);

  // Transformation des données en format KPI analysable
  const kpiData = useMemo((): KpiDataPoint[] => {
    const kpis: KpiDataPoint[] = [];
    
    // Données spécifiques au rôle CEO
    if (role === 'CEO' && roleKpiData && typeof roleKpiData === 'object') {
      if (roleKpiData.globalRevenue !== undefined) {
        kpis.push({
          kpi: 'Chiffre d\'affaires global',
          value: `${(roleKpiData.globalRevenue / 1000000).toFixed(1)}M€`,
          status: roleKpiData.globalRevenue > 40000000 ? 'good' : 'warning',
          category: 'Finance'
        });
      }
      
      if (roleKpiData.consolidatedMargin !== undefined) {
        kpis.push({
          kpi: 'Marge consolidée',
          value: `${roleKpiData.consolidatedMargin}%`,
          target: '25%',
          status: roleKpiData.consolidatedMargin > 25 ? 'good' : 'critical',
          category: 'Finance'
        });
      }
      
      if (roleKpiData.roi !== undefined) {
        kpis.push({
          kpi: 'ROI',
          value: `${roleKpiData.roi}%`,
          target: '30%',
          status: roleKpiData.roi > 30 ? 'good' : 'warning',
          category: 'Finance'
        });
      }
    }
    
    // Données spécifiques au rôle Director
    if (role === 'Director' && roleKpiData && typeof roleKpiData === 'object') {
      if (roleKpiData.profitPerFte !== undefined) {
        kpis.push({
          kpi: 'Profit par FTE',
          value: `${roleKpiData.profitPerFte}€`,
          target: '80000€',
          status: roleKpiData.profitPerFte > 80000 ? 'good' : 'warning',
          category: 'Finance'
        });
      }
      
      if (roleKpiData.occupancy !== undefined) {
        kpis.push({
          kpi: 'Taux d\'occupation',
          value: `${roleKpiData.occupancy}%`,
          target: '85%',
          status: roleKpiData.occupancy > 85 ? 'good' : 'warning',
          category: 'Production'
        });
      }
      
      if (roleKpiData.absence !== undefined) {
        kpis.push({
          kpi: 'Absentéisme',
          value: `${roleKpiData.absence}%`,
          target: '5%',
          status: roleKpiData.absence < 5 ? 'good' : 'critical',
          category: 'RH'
        });
      }
    }
    
    // Intégration des données de page courante si disponibles
    if (currentPageData) {
      // Conversion dynamique selon le type de données
      Object.entries(currentPageData).forEach(([key, value]: [string, any]) => {
        if (typeof value === 'number' || typeof value === 'string') {
          kpis.push({
            kpi: key.replace(/([A-Z])/g, ' $1').trim(),
            value: value,
            status: 'good', // Par défaut, à améliorer avec des seuils
            category: 'Production'
          });
        }
      });
    }
    
    return kpis;
  }, [role, roleKpiData, currentPageData]);

  // Calcul des indicateurs de performance
  const performanceData = useMemo((): PerformanceIndicator[] => {
    const indicators: PerformanceIndicator[] = [];
    
    // Exemples d'indicateurs calculés
    if (roleKpiData) {
      if (role === 'CEO') {
        indicators.push({
          metric: 'Revenue Growth',
          current: roleKpiData.globalRevenue || 0,
          previous: 42000000, // Valeur simulée
          change: (roleKpiData.globalRevenue || 0) - 42000000,
          changePercent: ((roleKpiData.globalRevenue || 0) - 42000000) / 42000000 * 100,
          threshold: 40000000
        });
      }
      
      if (role === 'Director') {
        indicators.push({
          metric: 'Occupancy Trend',
          current: roleKpiData.occupancy || 0,
          previous: 84.5,
          change: (roleKpiData.occupancy || 0) - 84.5,
          changePercent: ((roleKpiData.occupancy || 0) - 84.5) / 84.5 * 100,
          threshold: 85
        });
      }
    }
    
    return indicators;
  }, [roleKpiData, role]);

  return {
    role,
    kpiData,
    performanceData,
    hierarchyPath,
    period: context?.period || 'week'
  };
}