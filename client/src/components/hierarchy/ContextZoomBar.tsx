import { ChevronRight, Home } from 'lucide-react';
import { KpiContext, HierarchyPath } from '../../types/hierarchy';
import { Button } from '../ui/button';
import { useQuery } from '@tanstack/react-query';

interface ContextZoomBarProps {
  context: KpiContext;
  onNavigate: (level: keyof HierarchyPath, context: Partial<KpiContext>) => void;
}

export function ContextZoomBar({ context, onNavigate }: ContextZoomBarProps) {
  const { data: sites = [] } = useQuery({ queryKey: ['/api/sites'] });
  const { data: activities = [] } = useQuery({ 
    queryKey: ['/api/activities', context.siteId],
    enabled: !!context.siteId 
  });
  const { data: teams = [] } = useQuery({ 
    queryKey: ['/api/teams', context.activityId],
    enabled: !!context.activityId 
  });
  const { data: supervisors = [] } = useQuery({ 
    queryKey: ['/api/supervisors', context.teamId],
    enabled: !!context.teamId 
  });

  const buildPath = (): HierarchyPath => {
    const path: HierarchyPath = {
      ceo: "Vue globale"
    };

    if (context.siteId) {
      const site = sites.find((s: any) => s.id === context.siteId);
      path.site = site ? { id: site.id, name: site.name } : { id: context.siteId, name: `Site ${context.siteId}` };
    }

    if (context.activityId) {
      const activity = activities.find((a: any) => a.id === context.activityId);
      path.activity = activity ? { id: activity.id, name: activity.name } : { id: context.activityId, name: `Activité ${context.activityId}` };
    }

    if (context.teamId) {
      const team = teams.find((t: any) => t.id === context.teamId);
      path.team = team ? { id: team.id, name: team.name } : { id: context.teamId, name: `Équipe ${context.teamId}` };
    }

    if (context.supervisorId) {
      const supervisor = supervisors.find((s: any) => s.id === context.supervisorId);
      path.supervisor = supervisor ? { id: supervisor.id, name: supervisor.name } : { id: context.supervisorId, name: `Superviseur ${context.supervisorId}` };
    }

    return path;
  };

  const path = buildPath();

  const handleNavigate = (level: keyof HierarchyPath) => {
    switch (level) {
      case 'ceo':
        if (typeof onNavigate === 'function') {
          onNavigate('ceo', { 
            role: 'CEO', 
            period: context.period,
            siteId: undefined,
            activityId: undefined,
            teamId: undefined,
            supervisorId: undefined
          });
        }
        break;
      case 'site':
        if (typeof onNavigate === 'function') {
          onNavigate('site', {
            role: 'Director',
            period: context.period,
            siteId: context.siteId,
            activityId: undefined,
            teamId: undefined,
            supervisorId: undefined
          });
        }
        break;
      case 'activity':
        // Navigation vers la page activité avec les paramètres corrects
        if (typeof onNavigate === 'function') {
          onNavigate('activity', {
            role: 'Activity',
            period: context.period,
            siteId: context.siteId,
            activityId: context.activityId,
            teamId: undefined,
            supervisorId: undefined
          });
        }
        break;
      case 'team':
        if (typeof onNavigate === 'function') {
          onNavigate('team', {
            role: 'ROP',
            period: context.period,
            siteId: context.siteId,
            activityId: context.activityId,
            teamId: context.teamId,
            supervisorId: undefined
          });
        }
        break;
      case 'supervisor':
        if (typeof onNavigate === 'function') {
          onNavigate('supervisor', {
            role: 'Supervisor',
            period: context.period,
            siteId: context.siteId,
            activityId: context.activityId,
            teamId: context.teamId,
            supervisorId: context.supervisorId
          });
        }
        break;
    }
  };

  return (
    <div className="flex items-center space-x-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg mb-6">
      <Home className="h-4 w-4 text-gray-500" />
      
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleNavigate('ceo')}
        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
      >
        {path.ceo}
      </Button>

      {path.site && (
        <>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleNavigate('site')}
            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
          >
            {path.site.name}
          </Button>
        </>
      )}

      {path.activity && (
        <>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleNavigate('activity')}
            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
          >
            {path.activity.name}
          </Button>
        </>
      )}

      {path.team && (
        <>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleNavigate('team')}
            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
          >
            {path.team.name}
          </Button>
        </>
      )}

      {path.supervisor && (
        <>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleNavigate('supervisor')}
            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
          >
            {path.supervisor.name}
          </Button>
        </>
      )}
    </div>
  );
}