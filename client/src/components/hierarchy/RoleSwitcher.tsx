import { useUserRole, useSetUserRole } from '../../hooks/useGetKpiByRole';
import { KpiContext } from '../../types/hierarchy';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { User } from 'lucide-react';

export function RoleSwitcher() {
  const currentRole = useUserRole();
  const setRole = useSetUserRole();

  const roles: { value: KpiContext['role']; label: string; description: string }[] = [
    { value: 'CEO', label: 'CEO', description: 'Vue exécutive globale' },
    { value: 'Director', label: 'Directeur', description: 'Pilotage site & activités' },
    { value: 'Activity', label: 'Resp. Activité', description: 'Gestion opérationnelle' },
    { value: 'ROP', label: 'ROP', description: 'Temps réel plateau' },
    { value: 'Supervisor', label: 'Superviseur', description: 'Équipe & qualité' }
  ];

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <User className="h-5 w-5" />
          <span>Simulateur de Rôle</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4">
          <Select value={currentRole} onValueChange={setRole}>
            <SelectTrigger className="w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {roles.map((role) => (
                <SelectItem key={role.value} value={role.value}>
                  <div>
                    <div className="font-medium">{role.label}</div>
                    <div className="text-xs text-gray-500">{role.description}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="text-sm text-gray-600">
            En production, le rôle serait déterminé par l'authentification
          </div>
        </div>
      </CardContent>
    </Card>
  );
}