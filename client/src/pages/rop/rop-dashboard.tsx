import { useState } from 'react';
import { motion } from 'framer-motion';
import { Monitor, Users, Phone, Clock, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { HierarchyFilter } from '../../components/hierarchy/HierarchyFilter';
import { ContextZoomBar } from '../../components/hierarchy/ContextZoomBar';
import { KpiContext } from '../../types/hierarchy';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useLocation } from 'wouter';
import { RoleSwitcher } from '../../components/hierarchy/RoleSwitcher';

export default function RopDashboard() {
  const [, setLocation] = useLocation();
  
  const [context, setContext] = useState<KpiContext>({
    role: 'ROP',
    period: 'M-1',
    siteId: 1,
    activityId: 1,
    teamId: 1
  });

  const handleNavigate = (level: keyof any, newContext: Partial<KpiContext>) => {
    if (newContext.role) {
      setContext(prev => ({ ...prev, ...newContext }) as KpiContext);
    }
    
    if (level === 'ceo') {
      setLocation('/ceo/graphs');
    } else if (level === 'site') {
      setLocation('/director/overview');
    } else if (level === 'activity') {
      setLocation('/activity/dashboard');
    } else if (level === 'supervisor') {
      setLocation('/supervisor/dashboard');
    }
  };

  // Données temps réel simulées
  const realTimeData = [
    { time: '09:00', calls: 45, agents: 12, occupation: 85 },
    { time: '10:00', calls: 52, agents: 15, occupation: 92 },
    { time: '11:00', calls: 48, agents: 14, occupation: 88 },
    { time: '12:00', calls: 38, agents: 12, occupation: 78 },
    { time: '13:00', calls: 42, agents: 13, occupation: 82 },
    { time: '14:00', calls: 55, agents: 16, occupation: 95 },
    { time: '15:00', calls: 49, agents: 15, occupation: 89 }
  ];

  const agentStatus = [
    { name: 'Disponibles', value: 8, color: '#22c55e' },
    { name: 'En Communication', value: 12, color: '#3b82f6' },
    { name: 'En Pause', value: 3, color: '#f59e0b' },
    { name: 'Formation', value: 2, color: '#8b5cf6' }
  ];

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center space-x-3"
      >
        <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
          <Monitor className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">ROP - Responsable Plateau</h1>
          <span className="text-xl font-bold text-gray-800 dark:text-gray-200">Supervision Temps Réel</span>
        </div>
      </motion.div>

      {/* Simulateur de rôle pour le développement */}
      <RoleSwitcher />

      {/* Navigation contextuelle */}
      <ContextZoomBar context={context} onNavigate={handleNavigate} />

      {/* Filtres hiérarchiques */}
      <HierarchyFilter role="ROP" context={context} onChange={setContext} />

      {/* Indicateurs temps réel */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Agents Actifs</CardTitle>
            <Users className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">25</div>
            <p className="text-xs text-green-100">sur 28 planifiés</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Appels en Cours</CardTitle>
            <Phone className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-blue-100">File d'attente: 3</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupation</CardTitle>
            <Monitor className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89%</div>
            <p className="text-xs text-purple-100">Objectif: 85%</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">TME</CardTitle>
            <Clock className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1:24</div>
            <p className="text-xs text-orange-100">vs 1:30 objectif</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertes</CardTitle>
            <AlertTriangle className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-red-100">Dépassement SLA</p>
          </CardContent>
        </Card>
      </div>

      {/* Graphiques temps réel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Activité en Temps Réel</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={realTimeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="calls" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                <Area type="monotone" dataKey="agents" stackId="2" stroke="#22c55e" fill="#22c55e" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>État des Agents</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={agentStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {agentStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Actions urgentes */}
      <Card>
        <CardHeader>
          <CardTitle>Actions Plateau</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col">
              <Users className="h-6 w-6 mb-2" />
              Gérer Pauses
            </Button>
            <Button variant="outline" className="h-20 flex-col text-red-600">
              <AlertTriangle className="h-6 w-6 mb-2" />
              Urgence SLA
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Phone className="h-6 w-6 mb-2" />
              Redistribuer
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Monitor className="h-6 w-6 mb-2" />
              Vue Détaillée
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}