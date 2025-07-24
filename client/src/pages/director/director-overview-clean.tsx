import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building, Users, TrendingUp, AlertTriangle, ArrowDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { useGetKpiByRole } from '../../hooks/useGetKpiByRole';
import { HierarchyFilter } from '../../components/hierarchy/HierarchyFilter';
import { ContextZoomBar } from '../../components/hierarchy/ContextZoomBar';
import { KpiContext } from '../../types/hierarchy';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useLocation } from 'wouter';
import { RoleSwitcher } from '../../components/hierarchy/RoleSwitcher';
import { SmartAiAssistant, useSmartAiAssistant } from '../../components/ai/SmartAiAssistant';
import { SfrKpiCard } from '../../components/sfr/SfrKpiCard';

export default function DirectorOverviewClean() {
  const [, setLocation] = useLocation();
  const { isOpen: isAiOpen, openAssistant, closeAssistant } = useSmartAiAssistant();
  const [context, setContext] = useState<KpiContext>({
    role: 'Director',
    period: 'M',
    siteId: 1 // Par défaut sur le premier site
  });

  // Récupération des paramètres URL pour le filtrage par site
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const siteIdParam = urlParams.get('siteId');
    const siteNameParam = urlParams.get('siteName');
    
    if (siteIdParam) {
      setContext(prev => ({ 
        ...prev, 
        siteId: parseInt(siteIdParam)
      }));
    }
  }, []);

  const { data: kpiData, isLoading } = useGetKpiByRole('Director', context);

  const handleZoomToActivity = (activityId: number, activityName: string) => {
    setLocation(`/activity/dashboard?siteId=${context.siteId}&activityId=${activityId}`);
  };

  const handleNavigate = (level: string, newContext: Partial<KpiContext>) => {
    setContext(prev => ({ ...prev, ...newContext }));
    if (newContext.role === 'Activity') {
      setLocation('/activity/dashboard');
    } else if (newContext.role === 'CEO') {
      setLocation('/ceo/graphs');
    }
  };

  // Mapping site vers BU
  const siteToBusinessUnit: { [key: number]: string } = {
    1: 'PALMIER',  // Palmier
    2: 'MARINA',   // Marina  
    3: 'MEDINA',   // Maarif -> Medina
    4: 'ATLAS'     // Atlas
  };

  // Activités par site basées sur le mapping réel
  const getActivitiesBySite = (siteId: number) => {
    const bu = siteToBusinessUnit[siteId];
    switch (bu) {
      case 'PALMIER':
        return [
          {
            activity: 'Orange Convergent Service Client',
            jobcode: 'MAPALORGCC4',
            secteur: 'Service client',
            type_activite: 'Entrant',
            margin: 32.1,
            volume: 1240,
            target: 30.0,
            managementRatio: { current: 8.5, lastYear: 9.2, change: -0.7, trend: 'improving' },
            headcount: { managers: 12, agents: 129 }
          }
        ];
      case 'MARINA':
        return [
          {
            activity: 'Engie TLV',
            jobcode: 'MAMARENGSA1',
            secteur: 'Télévente',
            type_activite: 'Sortant',
            margin: 28.7,
            volume: 856,
            target: 28.0,
            managementRatio: { current: 12.1, lastYear: 11.8, change: +0.3, trend: 'stable' },
            headcount: { managers: 9, agents: 65 }
          }
        ];
      case 'MEDINA':
        return [
          {
            activity: 'Free Everest',
            jobcode: 'MAMEDFRECC1',
            secteur: 'Rétention',
            type_activite: 'Entrant',
            margin: 35.2,
            volume: 634,
            target: 33.0,
            managementRatio: { current: 11.8, lastYear: 12.5, change: -0.7, trend: 'improving' },
            headcount: { managers: 15, agents: 112 }
          }
        ];
      case 'ATLAS':
        return [
          {
            activity: 'Bouygues Telecom SC',
            jobcode: 'MAATLBTLCC1',
            secteur: 'Service client',
            type_activite: 'Entrant',
            margin: 30.5,
            volume: 890,
            target: 29.0,
            managementRatio: { current: 10.2, lastYear: 11.1, change: -0.9, trend: 'improving' },
            headcount: { managers: 8, agents: 72 }
          },
          {
            activity: 'SFR Télévente',
            jobcode: 'SFR_GLOBAL',
            secteur: 'Télévente',
            type_activite: 'Sortant',
            margin: 26.8,
            volume: 634,
            target: 25.0,
            managementRatio: { current: 14.2, lastYear: 15.8, change: -1.6, trend: 'improving' },
            headcount: { managers: 28, agents: 169 },
            subActivities: [
              { name: 'CQTE', jobcode: 'MAATLSFRCC2' },
              { name: 'LEADS', jobcode: 'MAATLSFRCC3' },
              { name: 'PARC', jobcode: 'MAATLSFRCC5' }
            ]
          }
        ];
      default:
        return [];
    }
  };

  // Données dynamiques basées sur le site sélectionné
  const siteActivities = getActivitiesBySite(context.siteId || 1);
  
  // Données pour le Directeur
  const mockData = {
    profitPerFte: 85600,
    occupancy: 87.3,
    absence: 4.2,
    marginByActivity: siteActivities,
    managementRatio: {
      current: 12.8,
      lastYear: 12.9,
      change: -0.1,
      trend: 'improving',
      totalManagers: siteActivities.reduce((sum, act) => sum + act.headcount.managers, 0),
      totalAgents: siteActivities.reduce((sum, act) => sum + act.headcount.agents, 0),
      benchmark: 10.5
    }
  };

  const occupancyData = [
    { week: 'S1', occupancy: 85.2, target: 85.0 },
    { week: 'S2', occupancy: 86.8, target: 85.0 },
    { week: 'S3', occupancy: 87.1, target: 85.0 },
    { week: 'S4', occupancy: 88.5, target: 85.0 }
  ];

  const absenceData = [
    { month: 'Jan', absence: 3.8, rtt: 1.2, maladie: 2.1, formation: 0.5 },
    { month: 'Fév', absence: 4.1, rtt: 1.4, maladie: 2.3, formation: 0.4 },
    { month: 'Mar', absence: 3.9, rtt: 1.1, maladie: 2.4, formation: 0.4 },
    { month: 'Avr', absence: 4.2, rtt: 1.3, maladie: 2.5, formation: 0.4 }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="p-6 space-y-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Vue Directeur - Site {context.siteId === 1 ? 'Palmier' : context.siteId === 2 ? 'Marina' : context.siteId === 3 ? 'Maarif' : 'Atlas'}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Détail des activités opérationnelles - Vue site spécifique
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Building className="h-8 w-8 text-green-600" />
            <span className="text-xl font-bold text-gray-800 dark:text-gray-200">Direction</span>
          </div>
        </motion.div>

        {/* Simulateur de rôle pour le développement */}
        <RoleSwitcher />

        {/* Navigation contextuelle */}
        <ContextZoomBar context={context} onNavigate={handleNavigate} />

        {/* Filtres hiérarchiques */}
        <HierarchyFilter role="Director" context={context} onChange={setContext} />

        {/* KPIs Directeur */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Profit / FTE</CardTitle>
              <TrendingUp className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockData.profitPerFte.toLocaleString()}€</div>
              <p className="text-xs opacity-80">+8.3% vs N-1</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupancy</CardTitle>
              <Users className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockData.occupancy}%</div>
              <p className="text-xs opacity-80">Target: 85%</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Absence</CardTitle>
              <AlertTriangle className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockData.absence}%</div>
              <p className="text-xs opacity-80">-0.5% vs M-1</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Marge Moyenne</CardTitle>
              <TrendingUp className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {mockData.marginByActivity.length > 0 
                  ? (mockData.marginByActivity.reduce((sum, act) => sum + act.margin, 0) / mockData.marginByActivity.length).toFixed(1)
                  : '0.0'
                }%
              </div>
              <p className="text-xs opacity-80">Target: 28%</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Graphiques des performances */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Evolution Occupancy */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Évolution Occupancy (4 semaines)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={occupancyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis domain={[80, 90]} />
                    <Tooltip formatter={(value: any) => [`${value}%`, '']} />
                    <Line type="monotone" dataKey="occupancy" stroke="#10b981" strokeWidth={3} />
                    <Line type="monotone" dataKey="target" stroke="#ef4444" strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Absence Breakdown */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Répartition Absences (4 mois)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={absenceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="maladie" stackId="a" fill="#ef4444" />
                    <Bar dataKey="rtt" stackId="a" fill="#3b82f6" />
                    <Bar dataKey="formation" stackId="a" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Margin by Activity */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Performance par Activité - Site {siteToBusinessUnit[context.siteId || 1]}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {mockData.marginByActivity.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  Aucune activité configurée pour ce site
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockData.marginByActivity.map((activity, index) => (
                    <motion.div
                      key={activity.activity}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-800"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-lg">{activity.activity}</h4>
                        <span className="text-sm text-gray-500">{activity.jobcode}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Marge:</span>
                          <div className="font-bold text-xl">{activity.margin}%</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Volume:</span>
                          <div className="font-bold">{activity.volume}</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Managers:</span>
                          <div className="font-bold">{activity.headcount.managers}</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Agents:</span>
                          <div className="font-bold">{activity.headcount.agents}</div>
                        </div>
                      </div>
                      <div className="mt-2 text-xs">
                        <span className="text-gray-600 dark:text-gray-400">Secteur: </span>
                        <span className="font-medium">{activity.secteur}</span>
                        <span className="ml-4 text-gray-600 dark:text-gray-400">Type: </span>
                        <span className="font-medium">{activity.type_activite}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* SFR Details pour Atlas uniquement */}
        {(context.siteId === 4 || siteToBusinessUnit[context.siteId || 1] === 'ATLAS') && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>SFR Télévente - Détail par Sous-activité</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <SfrKpiCard subActivity="CQTE" />
                  <SfrKpiCard subActivity="LEADS" />
                  <SfrKpiCard subActivity="PARC" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Assistant IA */}
        <SmartAiAssistant 
          isOpen={isAiOpen} 
          onClose={closeAssistant}
          context={{
            role: 'Director',
            siteId: context.siteId,
            kpiData: mockData
          }}
        />

        {/* Bouton Assistant IA */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="fixed bottom-6 right-6"
        >
          <Button
            onClick={openAssistant}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 py-3 shadow-lg"
          >
            🤖 Assistant IA
          </Button>
        </motion.div>
      </div>
    </div>
  );
}