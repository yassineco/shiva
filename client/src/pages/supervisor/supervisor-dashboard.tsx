import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Users, Target, TrendingUp, MessageCircle, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { HierarchyFilter } from '../../components/hierarchy/HierarchyFilter';
import { ContextZoomBar } from '../../components/hierarchy/ContextZoomBar';
import { KpiContext } from '../../types/hierarchy';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useLocation } from 'wouter';
import { RoleSwitcher } from '../../components/hierarchy/RoleSwitcher';

export default function SupervisorDashboard() {
  const [, setLocation] = useLocation();
  
  const [context, setContext] = useState<KpiContext>({
    role: 'Supervisor',
    period: 'M-1',
    siteId: 1,
    activityId: 1,
    teamId: 1,
    supervisorId: 1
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
    } else if (level === 'team') {
      setLocation('/rop/dashboard');
    }
  };

  // Données équipe simulées
  const agentPerformance = [
    { agent: 'Marie D.', qualite: 92, productivite: 88, satisfaction: 4.2 },
    { agent: 'Paul M.', qualite: 85, productivite: 94, satisfaction: 4.0 },
    { agent: 'Sophie L.', qualite: 89, productivite: 91, satisfaction: 4.3 },
    { agent: 'Thomas R.', qualite: 78, productivite: 85, satisfaction: 3.8 },
    { agent: 'Julie B.', qualite: 94, productivite: 89, satisfaction: 4.5 },
  ];

  const weeklyTrend = [
    { day: 'Lun', qualite: 87, objectif: 85 },
    { day: 'Mar', qualite: 89, objectif: 85 },
    { day: 'Mer', qualite: 85, objectif: 85 },
    { day: 'Jeu', qualite: 91, objectif: 85 },
    { day: 'Ven', qualite: 88, objectif: 85 },
  ];

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center space-x-3"
      >
        <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center">
          <User className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Superviseur</h1>
          <span className="text-xl font-bold text-gray-800 dark:text-gray-200">Coaching & Qualité</span>
        </div>
      </motion.div>

      {/* Simulateur de rôle pour le développement */}
      <RoleSwitcher />

      {/* Navigation contextuelle */}
      <ContextZoomBar context={context} onNavigate={handleNavigate} />

      {/* Filtres hiérarchiques */}
      <HierarchyFilter role="Supervisor" context={context} onChange={setContext} />

      {/* KPIs Équipe */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Équipe</CardTitle>
            <Users className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-green-100">agents actifs</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Qualité Moyenne</CardTitle>
            <Target className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87.6%</div>
            <p className="text-xs text-blue-100">+2.3% vs semaine</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfaction</CardTitle>
            <Star className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.1/5</div>
            <p className="text-xs text-purple-100">Excellente équipe</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coaching</CardTitle>
            <MessageCircle className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-orange-100">sessions prévues</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance individuelle */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Performance par Agent</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={agentPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="agent" />
                <YAxis domain={[70, 100]} />
                <Tooltip />
                <Bar dataKey="qualite" fill="#3b82f6" />
                <Bar dataKey="productivite" fill="#22c55e" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Évolution Qualité Équipe</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis domain={[80, 95]} />
                <Tooltip />
                <Line type="monotone" dataKey="qualite" stroke="#8b5cf6" strokeWidth={2} />
                <Line type="monotone" dataKey="objectif" stroke="#e5e7eb" strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Liste des agents avec actions */}
      <Card>
        <CardHeader>
          <CardTitle>Suivi Individuel</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {agentPerformance.map((agent, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">{agent.agent}</div>
                    <div className="text-sm text-gray-500">
                      Qualité: {agent.qualite}% | Productivité: {agent.productivite}% | Satisfaction: {agent.satisfaction}/5
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline">
                    <MessageCircle className="h-4 w-4 mr-1" />
                    Coaching
                  </Button>
                  <Button size="sm" variant="outline">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    Formation
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions superviseur */}
      <Card>
        <CardHeader>
          <CardTitle>Outils Superviseur</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col">
              <MessageCircle className="h-6 w-6 mb-2" />
              Session Coaching
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Target className="h-6 w-6 mb-2" />
              Évaluation
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <TrendingUp className="h-6 w-6 mb-2" />
              Plan Formation
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Star className="h-6 w-6 mb-2" />
              Feedback 360°
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}