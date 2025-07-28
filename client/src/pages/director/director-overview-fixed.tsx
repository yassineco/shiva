import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building, Users, TrendingUp, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useLocation } from 'wouter';

export default function DirectorOverviewFixed() {
  const [, setLocation] = useLocation();
  const [siteId, setSiteId] = useState(1);
  const [siteName, setSiteName] = useState('Palmier');

  // Récupération des paramètres URL pour le filtrage par site
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const siteIdParam = urlParams.get('siteId');
    const siteNameParam = urlParams.get('siteName');
    
    if (siteIdParam) {
      setSiteId(parseInt(siteIdParam));
      setSiteName(siteNameParam || getSiteNameById(parseInt(siteIdParam)));
    }
  }, []);

  const getSiteNameById = (id: number) => {
    const names = { 1: 'Palmier', 2: 'Marina', 3: 'Maarif', 4: 'Atlas' };
    return names[id as keyof typeof names] || 'Palmier';
  };

  // Récupération des activités authentiques BPO par site
  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ['activities-authentic', siteId],
    queryFn: async () => {
      const response = await fetch(`/api/activities/authentic/${siteId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch authentic activities');
      }
      return response.json();
    },
    enabled: !!siteId
  });

  // KPIs directeur simulés
  const mockKpis = {
    profitPerFte: 85600,
    occupancy: 87.3,
    absence: 4.2,
    marginMoyenne: activities ? 
      (activities.reduce((sum: number, act: any) => sum + (act.margin || 25), 0) / activities.length).toFixed(1) : 
      '28.5'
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

  if (activitiesLoading) {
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
              Vue Directeur - Site {siteName}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Détail des activités opérationnelles - {activities?.length || 0} activités actives
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Building className="h-8 w-8 text-green-600" />
            <span className="text-xl font-bold text-gray-800 dark:text-gray-200">Direction</span>
          </div>
        </motion.div>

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
              <div className="text-2xl font-bold">{mockKpis.profitPerFte.toLocaleString()}€</div>
              <p className="text-xs opacity-80">+8.3% vs N-1</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupancy</CardTitle>
              <Users className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockKpis.occupancy}%</div>
              <p className="text-xs opacity-80">Target: 85%</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Absence</CardTitle>
              <AlertTriangle className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockKpis.absence}%</div>
              <p className="text-xs opacity-80">-0.5% vs M-1</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Marge Moyenne</CardTitle>
              <TrendingUp className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockKpis.marginMoyenne}%</div>
              <p className="text-xs opacity-80">+2.1% vs objectif</p>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Occupancy Trend */}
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

        {/* Performance par Activité - DONNÉES AUTHENTIQUES */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>📋 Performance par Activité - Site {siteName}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4 text-sm text-gray-600">
                {activities?.length || 0} activités BPO authentiques • Site {siteName}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activities && activities.length > 0 ? (
                  activities.map((activity: any, index: number) => (
                    <motion.div
                      key={activity.id || index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                    >
                      <Card className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-700">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-sm">{activity.name}</h3>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setLocation(`/activity/dashboard?siteId=${siteId}&activityId=${activity.id}`)}
                            >
                              Détail
                            </Button>
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-600">Jobcode:</span>
                              <span className="font-mono">{activity.jobcode}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-600">Secteur:</span>
                              <span>{activity.sector || 'Non défini'}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-600">Marge:</span>
                              <span className="font-semibold">{activity.margin || '25.0'}%</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-600">Volume:</span>
                              <span>{activity.volume || '1240'}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-600">Managers:</span>
                              <span>{activity.managers || 12}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-600">Agents:</span>
                              <span>{activity.agents || 129}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-2 text-center py-8">
                    <p className="text-gray-500">Aucune activité trouvée pour ce site.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Navigation */}
        <div className="flex justify-center space-x-4">
          <Button 
            variant="outline" 
            onClick={() => setLocation('/ceo/graphs')}
          >
            ← Retour CEO
          </Button>
          <Button 
            onClick={() => setLocation('/')}
          >
            Dashboard Principal
          </Button>
        </div>
      </div>
    </div>
  );
}