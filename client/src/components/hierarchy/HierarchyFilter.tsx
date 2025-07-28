import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { KpiContext } from '../../types/hierarchy';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { useAuthenticActivitiesBySite } from '../../hooks/useRealisticKpis';

interface HierarchyFilterProps {
  role: KpiContext['role'];
  context: KpiContext;
  onChange: (context: KpiContext) => void;
}

export function HierarchyFilter({ role, context, onChange }: HierarchyFilterProps) {
  const { data: sites = [] } = useQuery({
    queryKey: ['/api/sites'],
    enabled: ['CEO', 'Director'].includes(role),
  });

  // 🆕 Utiliser les activités authentiques BPO par site
  const { data: authenticActivities = [] } = useAuthenticActivitiesBySite(context.siteId);

  const { data: activities = [] } = useQuery({
    queryKey: ['/api/activities', context.siteId],
    enabled: ['CEO', 'Director', 'Activity'].includes(role) && !!context.siteId,
  });

  const { data: teams = [] } = useQuery({
    queryKey: ['/api/teams', context.activityId],
    enabled: ['CEO', 'Director', 'Activity', 'ROP'].includes(role) && !!context.activityId,
  });

  const { data: supervisors = [] } = useQuery({
    queryKey: ['/api/supervisors', context.teamId],
    enabled: ['CEO', 'Director', 'Activity', 'ROP', 'Supervisor'].includes(role) && !!context.teamId,
  });

  const updateContext = (field: keyof KpiContext, value: any) => {
    const newContext = { ...context, [field]: value };
    
    // Reset des niveaux inférieurs quand on change un niveau supérieur
    if (field === 'siteId') {
      newContext.activityId = undefined;
      newContext.teamId = undefined;
      newContext.supervisorId = undefined;
    } else if (field === 'activityId') {
      newContext.teamId = undefined;
      newContext.supervisorId = undefined;
    } else if (field === 'teamId') {
      newContext.supervisorId = undefined;
    }
    
    onChange(newContext);
  };

  const canFilterBy = (level: string) => {
    switch (role) {
      case 'CEO':
        return true; // CEO peut filtrer par tout
      case 'Director':
        return ['activity', 'team', 'supervisor'].includes(level);
      case 'Activity':
        return ['team', 'supervisor'].includes(level);
      case 'ROP':
        return ['team'].includes(level);
      case 'Supervisor':
        return false; // Superviseur ne peut pas filtrer
      default:
        return false;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Filtres hiérarchiques</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {/* Période */}
          <div>
            <label className="block text-sm font-medium mb-2">Période</label>
            <Select 
              value={context.period} 
              onValueChange={(value: KpiContext['period']) => updateContext('period', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="M-1">Mois précédent</SelectItem>
                <SelectItem value="M">Mois en cours</SelectItem>
                <SelectItem value="YTD">Année en cours</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Site */}
          {canFilterBy('site') && (
            <div>
              <label className="block text-sm font-medium mb-2">Site</label>
              <Select 
                value={context.siteId?.toString() || "all"} 
                onValueChange={(value) => updateContext('siteId', value === "all" ? undefined : parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tous les sites" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les sites</SelectItem>
                  {sites.map((site: any) => (
                    <SelectItem key={site.id} value={site.id.toString()}>
                      {site.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Activité - AUTHENTIQUES BPO */}
          {canFilterBy('activity') && context.siteId && (
            <div>
              <label className="block text-sm font-medium mb-2">Activité</label>
              <Select 
                value={context.activityId?.toString() || "all"} 
                onValueChange={(value) => updateContext('activityId', value === "all" ? undefined : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les activités" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les activités</SelectItem>
                  {authenticActivities.map((activity: any) => (
                    <SelectItem key={activity.id} value={activity.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{activity.name}</span>
                        <span className="text-xs text-gray-500">
                          {activity.sector} • {activity.jobcode}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {authenticActivities.length > 0 && (
                <div className="text-xs text-green-600 mt-1">
                  {authenticActivities.length} activités BPO authentiques
                </div>
              )}
            </div>
          )}

          {/* Équipe */}
          {canFilterBy('team') && context.activityId && (
            <div>
              <label className="block text-sm font-medium mb-2">Équipe</label>
              <Select 
                value={context.teamId?.toString() || "all"} 
                onValueChange={(value) => updateContext('teamId', value === "all" ? undefined : parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les équipes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les équipes</SelectItem>
                  {teams.map((team: any) => (
                    <SelectItem key={team.id} value={team.id.toString()}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Superviseur */}
          {canFilterBy('supervisor') && context.teamId && (
            <div>
              <label className="block text-sm font-medium mb-2">Superviseur</label>
              <Select 
                value={context.supervisorId?.toString() || "all"} 
                onValueChange={(value) => updateContext('supervisorId', value === "all" ? undefined : parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tous les superviseurs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les superviseurs</SelectItem>
                  {supervisors.map((supervisor: any) => (
                    <SelectItem key={supervisor.id} value={supervisor.id.toString()}>
                      {supervisor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}