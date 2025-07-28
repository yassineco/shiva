import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Building2, Target, BarChart3, Users, ArrowDown, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { useGetKpiByRole } from '../../hooks/useGetKpiByRole';
import { KpiContext } from '../../types/hierarchy';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line } from 'recharts';
import { useLocation, useRoute } from 'wouter';
import { FinanceKpiCard } from '../../components/kpi/FinanceKpiCard';
import { ContribMarginCard } from '../../components/kpi/ContribMarginCard';
import { WorkloadEfficiencyCard } from '../../components/kpi/WorkloadEfficiencyCard';
import { WorkforceKpiCard } from '../../components/kpi/WorkforceKpiCard';
import { Radar6KpiCard } from '../../components/kpi/Radar6KpiCard';
import { FlashVsPnlDeltaCard } from '../../components/kpi/FlashVsPnlDeltaCard';
import { SupportEfficiencyCard } from '../../components/kpi/SupportEfficiencyCard';
import { StaffingStructureCard } from '../../components/kpi/StaffingStructureCard';
import { PeriodFilter, type PeriodType, PERIOD_OPTIONS } from '../../components/filters/PeriodFilter';

// Mapping des activités par site selon fichier jobcodes authentiques fourni
const activitiesBySite = {
  1: [ // Palmier - BU PALMIER (activités principales du mapping)
    { id: 1, name: "Orange Convergent Service Client", jobcode: "MAPALORGCC4", operation: "ORANGE AC", sector: "Service client" },
    { id: 11, name: "La Poste Mobile SC", jobcode: "MAPALLAPCC1", operation: "LPM SC", sector: "Service client" },
    { id: 12, name: "Orange TLV", jobcode: "MAPALORGCC5", operation: "ORANGE RCP", sector: "Télévente" },
    { id: 13, name: "Total Energie", jobcode: "MAPALDENBO1", operation: "TOTAL ENERGIE", sector: "Service client" },
  ],
  2: [ // Marina - BU MARINA (activités principales du mapping)
    { id: 2, name: "Engie TLV", jobcode: "MAMARENGSA1", operation: "ENGIE TLV AS", sector: "Télévente" },
    { id: 21, name: "Engie SC", jobcode: "MAMARENGCC1", operation: "ENGIE SC", sector: "Service client" },
    { id: 22, name: "Uber Data Entry", jobcode: "MAMARUBRCC1", operation: "UBER", sector: "Service client" },
    { id: 23, name: "Danone", jobcode: "MAMARDANCC1", operation: "DANONE", sector: "Service client" },
  ],
  3: [ // Maarif - BU MEDINA (activités principales du mapping)
    { id: 3, name: "Free Everest", jobcode: "MAMEDFRECC1", operation: "FREE RET", sector: "Rétention" },
    { id: 31, name: "Free ACF", jobcode: "MAMEDFRECC2", operation: "FREE ACF", sector: "Service client" },
    { id: 32, name: "Free Télévente", jobcode: "MAMEDFRESA1", operation: "FREE TLV", sector: "Télévente" },
    { id: 33, name: "Beaumanoir", jobcode: "MAMEDBMRCC1", operation: "BEAUMANOIR", sector: "Service client" },
  ],
  4: [ // Atlas - BU ATLAS (activités principales du mapping)
    { id: 4, name: "Bouygues Telecom SC", jobcode: "MAATLBTLCC1", operation: "BOUYGUES SC", sector: "Service client" },
    { id: 41, name: "Bouygues Telecom TLV", jobcode: "MAATLBTLSA1", operation: "BOUYGUES TLV", sector: "Télévente" },
    { id: 42, name: "ENI SC", jobcode: "MAATLENICC5", operation: "ENI SC", sector: "Service client" },
    { id: 43, name: "ENI TLV", jobcode: "MAATLENISA1", operation: "ENI TLV", sector: "Télévente" },
  ]
};

const getActivitiesForSite = (siteId: number) => {
  return activitiesBySite[siteId as keyof typeof activitiesBySite] || [];
};

// Fonction pour trouver une activité par ID
const getActivityById = (activityId: number) => {
  const allActivities = Object.values(activitiesBySite).flat();
  return allActivities.find(a => a.id === activityId);
};

// Fonction pour générer les KPIs spécifiques d'une activité
const getActivityPerformanceData = (activityId: number, period: PeriodType) => {
  const activity = getActivityById(activityId);
  if (!activity) return null;

  const baseMultipliers = {
    'Service client': { ca: 850, budget: 920, ratio: 13.8, effectifs: 95, satisfaction: 87.2, aht: 485, fcr: 78.5 },
    'Télévente': { ca: 650, budget: 710, ratio: 15.2, effectifs: 72, satisfaction: 82.1, aht: 620, fcr: 65.2 },
    'Rétention': { ca: 750, budget: 830, ratio: 14.5, effectifs: 85, satisfaction: 89.4, aht: 580, fcr: 71.8 },
    'Service technique': { ca: 580, budget: 640, ratio: 16.8, effectifs: 58, satisfaction: 85.6, aht: 720, fcr: 82.3 },
    'Back Office': { ca: 420, budget: 480, ratio: 18.2, effectifs: 42, satisfaction: 88.9, aht: 0, fcr: 95.1 }
  };

  const base = baseMultipliers[activity.sector as keyof typeof baseMultipliers] || baseMultipliers['Service client'];
  const variation = 0.85 + (activityId % 10) * 0.03;

  return {
    activity,
    kpis: {
      caRealise: Math.round(base.ca * variation * 1000),
      budget: Math.round(base.budget * 1000),
      ratioEncadrement: Math.round(base.ratio * 10) / 10,
      effectifs: Math.round(base.effectifs * variation),
      satisfaction: Math.round(base.satisfaction * 10) / 10,
      aht: Math.round(base.aht * variation),
      fcr: Math.round(base.fcr * 10) / 10,
      performanceScore: Math.round((base.ca * variation / base.budget) * 100 * 10) / 10
    }
  };
};

// Données de tendance pour les graphiques
const generateTrendData = (activityId: number) => {
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'];
  return months.map((month, index) => ({
    month,
    ca: 650000 + (activityId % 3) * 100000 + Math.random() * 50000,
    satisfaction: 82 + (activityId % 5) * 2 + Math.random() * 5,
    aht: 480 + (activityId % 4) * 30 + Math.random() * 40,
    fcr: 70 + (activityId % 6) * 3 + Math.random() * 8
  }));
};

export default function ActivityManager() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute('/activity/:activityId');
  
  const activityId = params?.activityId ? parseInt(params.activityId) : 1;
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('current-month');
  
  const [context, setContext] = useState<KpiContext>({
    role: 'Activity',
    period: 'M',
    activityId: activityId
  });

  const { data: kpiData, isLoading } = useGetKpiByRole('Activity', context);
  
  const activityData = getActivityPerformanceData(activityId, selectedPeriod);
  const trendData = generateTrendData(activityId);

  if (!activityData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Activité non trouvée</h1>
        </div>
      </div>
    );
  }

  const handleNavigateBack = () => {
    setLocation('/director/overview');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* En-tête avec informations de l'activité */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Responsable d'Activité - {activityData.activity.name}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {activityData.activity.operation} • Secteur: {activityData.activity.sector} • Code: {activityData.activity.jobcode}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <PeriodFilter
              selectedPeriod={selectedPeriod}
              onPeriodChange={setSelectedPeriod}
              options={PERIOD_OPTIONS}
            />
            <Button variant="outline" onClick={handleNavigateBack}>
              ← Retour Vue Directeur
            </Button>
          </div>
        </motion.div>

        {/* Performance de l'Activité - Structure similaire directeur */}
        <Card className="border-l-4 border-green-500 bg-gradient-to-br from-green-50 to-blue-50">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2 text-xl">
              <Activity className="h-6 w-6 text-green-600" />
              <span>Performance Activité - {activityData.activity.name}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Radar Diagnostic Activité */}
            <div className="mb-6">
              <Radar6KpiCard 
                data={{
                  completudeBudget: Math.round(activityData.kpis.performanceScore),
                  cmRealise: Math.round(activityData.kpis.performanceScore * 0.31 * 10) / 10,
                  caParHeure: Math.round(activityData.kpis.caRealise / activityData.kpis.effectifs / 8),
                  tauxAbsence: 4.2,
                  tauxProductivite: Math.round(activityData.kpis.performanceScore * 0.85),
                  assSupImp: 18.5,
                  period: selectedPeriod
                }}
                className=""
              />
            </div>

            {/* Flash vs PNL Delta Activité */}
            <div className="mb-6">
              <FlashVsPnlDeltaCard 
                data={{
                  period: selectedPeriod,
                  flashAmount: activityData.kpis.budget,
                  pnlAmount: activityData.kpis.caRealise,
                  periodType: selectedPeriod.includes('month') ? 'monthly' : 'monthly'
                }}
                className=""
              />
            </div>

            {/* KPI Cards Activité - Structure identique directeur */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {/* Finance compact */}
              <FinanceKpiCard 
                data={{
                  title: "Budget vs Réalisé",
                  budget: activityData.kpis.budget,
                  chiffreAffaires: activityData.kpis.caRealise,
                  currency: 'EUR'
                }}
              />

              {/* Marge contributive */}
              <ContribMarginCard 
                data={{
                  budgeted: 30.0,
                  realized: Math.round(activityData.kpis.performanceScore * 0.31 * 10) / 10,
                  objective: 25.0,
                  currency: 'EUR'
                }}
              />

              {/* Efficacité Charge */}
              <WorkloadEfficiencyCard 
                data={{
                  heuresTravaillees: activityData.kpis.effectifs * 8 * 22, // effectifs * 8h/jour * 22j/mois
                  heuresCredit: Math.round(activityData.kpis.effectifs * 8 * 22 * 0.05), // 5% des heures travaillées
                  caParHeure: Math.round(activityData.kpis.caRealise / (activityData.kpis.effectifs * 8 * 22)),
                  period: selectedPeriod
                }}
                seuilRentabilite={26}
              />

              {/* RH */}
              <WorkforceKpiCard 
                data={{
                  tauxAbsence: 4.2,
                  tauxProductivite: Math.round(activityData.kpis.performanceScore * 0.85),
                  tauxDisponibilite: 15.5,
                  period: selectedPeriod
                }}
              />

              {/* Structure d'encadrement */}
              <StaffingStructureCard 
                data={{
                  ratioEncadrementN1: activityData.kpis.ratioEncadrement,
                  ratioObjectif: 10.5,
                  effectifManagers: Math.round(activityData.kpis.effectifs * activityData.kpis.ratioEncadrement / 100),
                  effectifAgents: activityData.kpis.effectifs - Math.round(activityData.kpis.effectifs * activityData.kpis.ratioEncadrement / 100),
                  performance: activityData.kpis.ratioEncadrement <= 12 ? 'good' : 'warning',
                  period: selectedPeriod
                }}
              />

              {/* Support efficacité */}
              <SupportEfficiencyCard 
                data={{
                  performance: 'good',
                  period: selectedPeriod
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Graphiques de performance comme vue directeur */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Marge par Semaine */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  <span>Évolution Marge - {activityData.activity.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={[
                    { week: 'S1', margin: activityData.kpis.performanceScore * 0.28, target: 25 },
                    { week: 'S2', margin: activityData.kpis.performanceScore * 0.31, target: 25 },
                    { week: 'S3', margin: activityData.kpis.performanceScore * 0.29, target: 25 },
                    { week: 'S4', margin: activityData.kpis.performanceScore * 0.33, target: 25 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis tickFormatter={(value) => `${value}%`} />
                    <Tooltip formatter={(value: any) => [`${value.toFixed(1)}%`, value >= 25 ? 'Objectif atteint' : 'Sous objectif']} />
                    <Bar dataKey="margin" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="target" fill="#ef4444" fillOpacity={0.3} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Occupancy Trend */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  <span>Occupancy & AHT</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={[
                    { week: 'S1', occupancy: 85.2, aht: activityData.kpis.aht * 0.95, target: 85.0 },
                    { week: 'S2', occupancy: 86.8, aht: activityData.kpis.aht * 1.02, target: 85.0 },
                    { week: 'S3', occupancy: 87.1, aht: activityData.kpis.aht * 0.98, target: 85.0 },
                    { week: 'S4', occupancy: 88.5, aht: activityData.kpis.aht * 1.05, target: 85.0 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis yAxisId="left" tickFormatter={(value) => `${value}%`} />
                    <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => `${value}s`} />
                    <Tooltip formatter={(value: any, name: string) => [
                      name === 'occupancy' ? `${value.toFixed(1)}%` : `${Math.round(value)}s`,
                      name === 'occupancy' ? 'Occupancy' : 'AHT'
                    ]} />
                    <Line yAxisId="left" type="monotone" dataKey="occupancy" stroke="#8b5cf6" strokeWidth={3} />
                    <Line yAxisId="right" type="monotone" dataKey="aht" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" />
                    <Line yAxisId="left" type="monotone" dataKey="target" stroke="#ef4444" strokeWidth={1} strokeDasharray="3 3" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Graphique Absentéisme et FCR */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Répartition des absences */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-orange-600" />
                  <span>Répartition Absences</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={[
                    { month: 'Jan', rtt: 1.2, maladie: 2.1, formation: 0.5 },
                    { month: 'Fév', rtt: 1.4, maladie: 2.3, formation: 0.4 },
                    { month: 'Mar', rtt: 1.1, maladie: 2.4, formation: 0.4 },
                    { month: 'Avr', rtt: 1.3, maladie: 2.5, formation: 0.4 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `${value}%`} />
                    <Tooltip formatter={(value: any) => [`${value}%`, '']} />
                    <Bar dataKey="maladie" stackId="a" fill="#ef4444" />
                    <Bar dataKey="rtt" stackId="a" fill="#3b82f6" />
                    <Bar dataKey="formation" stackId="a" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Évolution FCR et Satisfaction */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-green-600" />
                  <span>FCR & Satisfaction</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={[
                    { month: 'Jan', fcr: activityData.kpis.fcr * 0.95, satisfaction: activityData.kpis.satisfaction * 0.97 },
                    { month: 'Fév', fcr: activityData.kpis.fcr * 0.98, satisfaction: activityData.kpis.satisfaction * 0.99 },
                    { month: 'Mar', fcr: activityData.kpis.fcr * 1.02, satisfaction: activityData.kpis.satisfaction * 1.01 },
                    { month: 'Avr', fcr: activityData.kpis.fcr, satisfaction: activityData.kpis.satisfaction }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis domain={[65, 95]} tickFormatter={(value) => `${value}%`} />
                    <Tooltip formatter={(value: any, name: string) => [
                      `${value.toFixed(1)}%`, 
                      name === 'fcr' ? 'First Call Resolution' : 'Satisfaction Client'
                    ]} />
                    <Line type="monotone" dataKey="fcr" stroke="#10b981" strokeWidth={3} />
                    <Line type="monotone" dataKey="satisfaction" stroke="#3b82f6" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Détails RH et Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-green-600" />
                  <span>Équipe {activityData.activity.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {activityData.kpis.effectifs}
                    </div>
                    <div className="text-sm text-gray-600">Effectifs Total</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {activityData.kpis.ratioEncadrement}%
                    </div>
                    <div className="text-sm text-gray-600">Ratio Encadrement</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  <span>Efficacité Opérationnelle</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {activityData.kpis.aht > 0 ? `${activityData.kpis.aht}s` : 'N/A'}
                    </div>
                    <div className="text-sm text-gray-600">AHT Moyen</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {activityData.kpis.fcr}%
                    </div>
                    <div className="text-sm text-gray-600">FCR</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Détails Financiers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <span>Résultats Financiers</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {(activityData.kpis.caRealise / 1000).toFixed(0)}K€
                    </div>
                    <div className="text-sm text-gray-600">CA Réalisé</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {(activityData.kpis.budget / 1000).toFixed(0)}K€
                    </div>
                    <div className="text-sm text-gray-600">Budget</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-orange-600" />
                  <span>Performance</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {activityData.kpis.performanceScore}%
                    </div>
                    <div className="text-sm text-gray-600">Score Global</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {activityData.kpis.satisfaction}%
                    </div>
                    <div className="text-sm text-gray-600">Satisfaction</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

      </div>
    </div>
  );
}