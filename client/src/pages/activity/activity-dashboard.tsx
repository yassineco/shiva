import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Building2, Target, BarChart3, Users } from 'lucide-react';
import { SupportEfficiencyCard } from '../../components/kpi/SupportEfficiencyCard';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
// import { useGetKpiByRole } from '../../hooks/useGetKpiByRole';
import { HierarchyFilter } from '../../components/hierarchy/HierarchyFilter';
import { ContextZoomBar } from '../../components/hierarchy/ContextZoomBar';
import { KpiContext } from '../../types/hierarchy';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useLocation } from 'wouter';
import { RoleSwitcher } from '../../components/hierarchy/RoleSwitcher';

export default function ActivityDashboard() {
  const [, setLocation] = useLocation();
  
  const [context, setContext] = useState<KpiContext>({
    role: 'Activity',
    period: 'M',
    siteId: 1,
    activityId: 1
  });

  // const { data: kpiData, isLoading } = useGetKpiByRole(context);
  const isLoading = false;

  const handleNavigate = (level: keyof any, newContext: Partial<KpiContext>) => {
    if (newContext.role) {
      setContext(prev => ({ ...prev, ...newContext }) as KpiContext);
    }
    
    // Navigation vers les pages appropriées selon le niveau
    if (level === 'ceo') {
      setLocation('/ceo/graphs');
    } else if (level === 'site') {
      setLocation('/director/overview');
    } else if (level === 'team') {
      setLocation('/rop/dashboard');
    } else if (level === 'supervisor') {
      setLocation('/supervisor/dashboard');
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center space-x-3"
      >
        <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
          <Building2 className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Responsable Activité</h1>
          <span className="text-xl font-bold text-gray-800 dark:text-gray-200">Gestion Opérationnelle</span>
        </div>
      </motion.div>

      {/* Simulateur de rôle pour le développement */}
      <RoleSwitcher />

      {/* Navigation contextuelle */}
      <ContextZoomBar context={context} onNavigate={handleNavigate} />

      {/* Filtres hiérarchiques */}
      <HierarchyFilter role="Activity" context={context} onChange={setContext} />

      {/* KPIs Principaux */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Volume Traité</CardTitle>
            <BarChart3 className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,247</div>
            <p className="text-xs text-blue-100">+12% vs mois dernier</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Productivité</CardTitle>
            <TrendingUp className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.2%</div>
            <p className="text-xs text-green-100">+2.1% vs objectif</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Qualité</CardTitle>
            <Target className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87.8%</div>
            <p className="text-xs text-purple-100">Conforme SLA</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Équipes</CardTitle>
            <Users className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-orange-100">2 actives, 1 en formation</p>
          </CardContent>
        </Card>
      </div>

      {/* Graphiques détaillés et Support Efficiency */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Performance par Équipe</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[
                { team: 'Alpha', performance: 94.2, target: 90 },
                { team: 'Beta', performance: 89.1, target: 90 },
                { team: 'Gamma', performance: 96.5, target: 90 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="team" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="performance" fill="#3b82f6" />
                <Bar dataKey="target" fill="#e5e7eb" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tendance Qualité</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={[
                { date: 'Sem 1', qualite: 85.2 },
                { date: 'Sem 2', qualite: 87.1 },
                { date: 'Sem 3', qualite: 86.8 },
                { date: 'Sem 4', qualite: 87.8 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[80, 95]} />
                <Tooltip />
                <Line type="monotone" dataKey="qualite" stroke="#8b5cf6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Support Efficiency Card pour Responsable d'Activité */}
        <SupportEfficiencyCard 
          data={{
            heuresAssistance: context.activityId === 1 ? 25 : 
                             context.activityId === 2 ? 32 :
                             context.activityId === 3 ? 18 : 28,
            heuresSupport: context.activityId === 1 ? 18 : 
                          context.activityId === 2 ? 22 :
                          context.activityId === 3 ? 12 : 20,
            heuresImproductives: context.activityId === 1 ? 8 : 
                                context.activityId === 2 ? 12 :
                                context.activityId === 3 ? 5 : 10,
            heuresTotales: context.activityId === 1 ? 520 : 
                          context.activityId === 2 ? 680 :
                          context.activityId === 3 ? 380 : 580,
            caParHeure: context.activityId === 1 ? 1520 : 
                       context.activityId === 2 ? 1380 :
                       context.activityId === 3 ? 1680 : 1450,
            etpEncadrementBase: 1,
            etpAgentTotal: context.activityId === 1 ? 15 : 
                          context.activityId === 2 ? 18 :
                          context.activityId === 3 ? 12 : 16,
            ratioEncadrementSansAss: context.activityId === 1 ? 6.7 : 
                                    context.activityId === 2 ? 5.6 :
                                    context.activityId === 3 ? 8.3 : 6.3,
            period: context.period === 'W' ? 'Semaine' :
                   context.period === 'M' ? 'Mois' :
                   context.period === 'Q' ? 'Trimestre' : 'Année'
          }}
          className=""
        />
      </div>

      {/* Actions rapides */}
      <Card>
        <CardHeader>
          <CardTitle>Actions Rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col">
              <Users className="h-6 w-6 mb-2" />
              Planning Équipes
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Target className="h-6 w-6 mb-2" />
              Contrôle Qualité
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <BarChart3 className="h-6 w-6 mb-2" />
              Rapport Activité
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <TrendingUp className="h-6 w-6 mb-2" />
              Formation
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}