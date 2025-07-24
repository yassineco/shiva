import { useQuery } from '@tanstack/react-query';
import { KpiContext, RoleKpiData } from '../types/hierarchy';

interface UseKpiByRoleOptions {
  enabled?: boolean;
  refetchInterval?: number;
  staleTime?: number;
}

export function useGetKpiByRole<T extends KpiContext['role']>(
  role: T,
  filters: KpiContext,
  options: UseKpiByRoleOptions = {}
) {
  const { enabled = true, refetchInterval, staleTime = 5 * 60 * 1000 } = options;

  // Build query parameters
  const searchParams = new URLSearchParams({
    period: filters.period,
  });

  if (filters.siteId !== undefined) {
    searchParams.append('siteId', filters.siteId.toString());
  }
  if (filters.activityId !== undefined) {
    searchParams.append('activityId', filters.activityId.toString());
  }
  if (filters.teamId !== undefined) {
    searchParams.append('teamId', filters.teamId.toString());
  }
  if (filters.supervisorId !== undefined) {
    searchParams.append('supervisorId', filters.supervisorId.toString());
  }

  const queryKey = ['/api/kpis', role.toLowerCase(), filters];

  return useQuery<RoleKpiData[T], Error>({
    queryKey,
    enabled: enabled && !!role,
    staleTime,
    refetchInterval,
    queryFn: async (): Promise<RoleKpiData[T]> => {
      const response = await fetch(`/api/kpis/${role.toLowerCase()}?${searchParams.toString()}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch ${role} KPIs: ${response.statusText}`);
      }
      
      return response.json();
    },
  });
}

// Hook pour obtenir le rôle utilisateur (simulé pour Replit)
export function useUserRole(): KpiContext['role'] {
  // En production, ceci viendrait de l'authentification
  // Pour Replit, on utilise localStorage ou une valeur par défaut
  if (typeof window !== 'undefined') {
    const storedRole = localStorage.getItem('userRole') as KpiContext['role'];
    return storedRole || 'CEO';
  }
  return 'CEO';
}

// Hook pour définir le rôle utilisateur
export function useSetUserRole() {
  return (role: KpiContext['role']) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('userRole', role);
      // Force une actualisation pour déclencher AutoRouter
      window.dispatchEvent(new Event('storage'));
      setTimeout(() => {
        window.location.reload();
      }, 100);
    }
  };
}