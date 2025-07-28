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
import { SupportEfficiencyCard } from '../../components/kpi/SupportEfficiencyCard';
import { Radar6KpiCard } from '../../components/kpi/Radar6KpiCard';
import { FlashVsPnlDeltaCard } from '../../components/kpi/FlashVsPnlDeltaCard';
import { FinanceKpiCard } from '../../components/kpi/FinanceKpiCard';
import { ContribMarginCard } from '../../components/kpi/ContribMarginCard';
import { WorkloadEfficiencyCard } from '../../components/kpi/WorkloadEfficiencyCard';
import { WorkforceKpiCard } from '../../components/kpi/WorkforceKpiCard';
import { StaffingStructureCard } from '../../components/kpi/StaffingStructureCard';
import { PeriodFilter, type PeriodType, PERIOD_OPTIONS } from '../../components/filters/PeriodFilter';

export default function DirectorOverview() {
  const [, setLocation] = useLocation();
  const { isOpen: isAiOpen, openAssistant, closeAssistant } = useSmartAiAssistant();
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('current-month');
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
        siteId: parseInt(siteIdParam),
        siteName: siteNameParam || undefined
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

  // Mapping site vers BU et multiplicateurs KPI
  const siteToBusinessUnit: { [key: number]: string } = {
    1: 'PALMIER',  // Palmier
    2: 'MARINA',   // Marina  
    3: 'MEDINA',   // Maarif -> Medina
    4: 'ATLAS'     // Atlas
  };

  const siteNames: { [key: number]: string } = {
    1: 'Palmier',
    2: 'Marina',
    3: 'Maarif',
    4: 'Atlas'
  };

  // Multiplicateurs KPI par site (vs global Maroc)
  const siteMultipliers: { [key: number]: { [key: string]: number } } = {
    1: { // Palmier - site performant
      completudeBudget: 1.15,
      cmRealise: 1.12,
      caParHeure: 1.18,
      tauxAbsence: 0.7,
      tauxProductivite: 1.08,
      assSupImp: 0.75,
      flashAmount: 0.25,  // 25% du total Maroc
      pnlAmount: 0.24
    },
    2: { // Marina - site moyen+
      completudeBudget: 1.08,
      cmRealise: 1.05,
      caParHeure: 1.12,
      tauxAbsence: 0.9,
      tauxProductivite: 1.03,
      assSupImp: 0.85,
      flashAmount: 0.28,
      pnlAmount: 0.27
    },
    3: { // Maarif - site en développement
      completudeBudget: 0.85,
      cmRealise: 0.88,
      caParHeure: 0.82,
      tauxAbsence: 1.4,
      tauxProductivite: 0.92,
      assSupImp: 1.2,
      flashAmount: 0.22,
      pnlAmount: 0.23
    },
    4: { // Atlas - site en amélioration
      completudeBudget: 0.92,
      cmRealise: 0.95,
      caParHeure: 0.94,
      tauxAbsence: 1.1,
      tauxProductivite: 0.97,
      assSupImp: 1.05,
      flashAmount: 0.25,
      pnlAmount: 0.26
    }
  };

  // Fonction pour générer les KPI site avec multiplicateurs
  const getSiteKpiData = (siteId: number, period: PeriodType) => {
    const multipliers = siteMultipliers[siteId] || siteMultipliers[1];
    
    // Données de base Maroc selon période
    const defaultKpi = {
      completudeBudget: 93.8,
      cmRealise: 30.2,
      caParHeure: 1400,
      tauxAbsence: 2.5,
      tauxProductivite: 92.0,
      assSupImp: 25.5,
      flashAmount: 412000,
      pnlAmount: 395000
    };

    const baseKpi: Record<PeriodType, typeof defaultKpi> = {
      'current-month': defaultKpi,
      'last-month': {
        completudeBudget: 98.5,
        cmRealise: 32.1,
        caParHeure: 1210,
        tauxAbsence: 5.8,
        tauxProductivite: 88.0,
        assSupImp: 28.2,
        flashAmount: 445000,
        pnlAmount: 442000
      },
      'last-quarter': {
        completudeBudget: 95.2,
        cmRealise: 31.8,
        caParHeure: 1350,
        tauxAbsence: 3.8,
        tauxProductivite: 89.5,
        assSupImp: 23.2,
        flashAmount: 1450000,
        pnlAmount: 1420000
      },
      'current-quarter': {
        completudeBudget: 89.2,
        cmRealise: 29.8,
        caParHeure: 1280,
        tauxAbsence: 3.2,
        tauxProductivite: 90.5,
        assSupImp: 22.8,
        flashAmount: 1235000,
        pnlAmount: 1180000
      },
      'current-semester': {
        completudeBudget: 91.7,
        cmRealise: 31.4,
        caParHeure: 1300,
        tauxAbsence: 4.1,
        tauxProductivite: 89.2,
        assSupImp: 24.1,
        flashAmount: 2580000,
        pnlAmount: 2520000
      },
      'current-year': {
        completudeBudget: 88.4,
        cmRealise: 30.8,
        caParHeure: 1250,
        tauxAbsence: 3.8,
        tauxProductivite: 91.1,
        assSupImp: 26.3,
        flashAmount: 5120000,
        pnlAmount: 4980000
      }
    };

    const base = baseKpi[period];
    
    return {
      completudeBudget: Math.min(base.completudeBudget * multipliers.completudeBudget, 120),
      cmRealise: base.cmRealise * multipliers.cmRealise,
      caParHeure: base.caParHeure * multipliers.caParHeure,
      tauxAbsence: base.tauxAbsence * multipliers.tauxAbsence,
      tauxProductivite: base.tauxProductivite * multipliers.tauxProductivite,
      assSupImp: base.assSupImp * multipliers.assSupImp,
      flashAmount: base.flashAmount * multipliers.flashAmount,
      pnlAmount: base.pnlAmount * multipliers.pnlAmount,
      period: PERIOD_OPTIONS[period]
    };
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
  
  // Données simulées pour le Directeur
  const mockData = {
    profitPerFte: 85600,
    occupancy: 87.3,
    absence: 4.2,
    marginByActivity: siteActivities,
    globalManagementRatio: {
      current: 11.4,
      lastYear: 12.3,
      change: -0.9,
      trend: 'improving',
      totalManagers: 55,
      totalAgents: 413,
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

  if (false) {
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
              Vue Directeur - Site {context.siteName || (context.siteId === 1 ? 'Palmier' : context.siteId === 2 ? 'Marina' : context.siteId === 3 ? 'Maarif' : 'Atlas')}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Détail des activités opérationnelles - {context.siteName ? `Focus sur ${context.siteName}` : 'Vue site spécifique'}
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

        {/* Filtre de période */}
        <div className="flex justify-between items-center">
          <div>
            <HierarchyFilter role="Director" context={context} onChange={setContext} />
          </div>
          <PeriodFilter selectedPeriod={selectedPeriod} onPeriodChange={setSelectedPeriod} />
        </div>

        {/* Performance du Site - Structure similaire CEO */}
        <Card className="border-l-4 border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2 text-xl">
              <Building className="h-6 w-6 text-blue-600" />
              <span>Performance Site - {siteNames[context.siteId || 1]}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Radar Diagnostic Site */}
            <div className="mb-6">
              <Radar6KpiCard 
                data={getSiteKpiData(context.siteId || 1, selectedPeriod)}
                className=""
              />
            </div>

            {/* Flash vs PNL Delta Site */}
            <div className="mb-6">
              <FlashVsPnlDeltaCard 
                data={{
                  period: getSiteKpiData(context.siteId || 1, selectedPeriod).period,
                  flashAmount: getSiteKpiData(context.siteId || 1, selectedPeriod).flashAmount,
                  pnlAmount: getSiteKpiData(context.siteId || 1, selectedPeriod).pnlAmount,
                  periodType: selectedPeriod.includes('month') ? 'monthly' : 'monthly'
                }}
                className=""
              />
            </div>

            {/* KPI Cards Site - Même structure que CEO */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {/* Finance compact */}
              <FinanceKpiCard 
                data={{
                  budget: getSiteKpiData(context.siteId || 1, selectedPeriod).flashAmount * 1.15,
                  caRealise: getSiteKpiData(context.siteId || 1, selectedPeriod).pnlAmount,
                  completudeBudget: getSiteKpiData(context.siteId || 1, selectedPeriod).completudeBudget,
                  performance: getSiteKpiData(context.siteId || 1, selectedPeriod).completudeBudget >= 95 ? 'good' : 
                              getSiteKpiData(context.siteId || 1, selectedPeriod).completudeBudget >= 85 ? 'warning' : 'critical',
                  period: getSiteKpiData(context.siteId || 1, selectedPeriod).period
                }}
              />

              {/* Marge contributive */}
              <ContribMarginCard 
                data={{
                  cmRealise: getSiteKpiData(context.siteId || 1, selectedPeriod).cmRealise,
                  cmObjectif: 30.0,
                  performance: getSiteKpiData(context.siteId || 1, selectedPeriod).cmRealise >= 28 ? 'good' : 
                              getSiteKpiData(context.siteId || 1, selectedPeriod).cmRealise >= 25 ? 'warning' : 'critical',
                  period: getSiteKpiData(context.siteId || 1, selectedPeriod).period
                }}
              />

              {/* Charge de travail */}
              <WorkloadEfficiencyCard 
                data={{
                  caParHeure: getSiteKpiData(context.siteId || 1, selectedPeriod).caParHeure,
                  objectifCaHeure: 1200,
                  performance: getSiteKpiData(context.siteId || 1, selectedPeriod).caParHeure >= 1300 ? 'good' : 
                              getSiteKpiData(context.siteId || 1, selectedPeriod).caParHeure >= 1100 ? 'warning' : 'critical',
                  period: getSiteKpiData(context.siteId || 1, selectedPeriod).period
                }}
              />
            </div>

            {/* Deuxième ligne KPI */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* RH */}
              <WorkforceKpiCard 
                data={{
                  tauxAbsence: getSiteKpiData(context.siteId || 1, selectedPeriod).tauxAbsence,
                  tauxProductivite: getSiteKpiData(context.siteId || 1, selectedPeriod).tauxProductivite,
                  performance: getSiteKpiData(context.siteId || 1, selectedPeriod).tauxAbsence <= 3 && 
                              getSiteKpiData(context.siteId || 1, selectedPeriod).tauxProductivite >= 90 ? 'good' :
                              getSiteKpiData(context.siteId || 1, selectedPeriod).tauxAbsence <= 6 && 
                              getSiteKpiData(context.siteId || 1, selectedPeriod).tauxProductivite >= 80 ? 'warning' : 'critical',
                  period: getSiteKpiData(context.siteId || 1, selectedPeriod).period
                }}
              />

              {/* Structure d'encadrement */}
              <StaffingStructureCard 
                data={{
                  ratioEncadrement: 11.2,
                  ratioObjectif: 10.5,
                  effectifManagers: Math.round(siteMultipliers[context.siteId || 1]?.flashAmount * 150 || 25),
                  effectifAgents: Math.round(siteMultipliers[context.siteId || 1]?.flashAmount * 1200 || 200),
                  performance: 'warning',
                  period: getSiteKpiData(context.siteId || 1, selectedPeriod).period
                }}
              />

              {/* Support efficacité */}
              <SupportEfficiencyCard 
                data={{
                  assSupImp: getSiteKpiData(context.siteId || 1, selectedPeriod).assSupImp,
                  objectifAssSupImp: 20.0,
                  performance: getSiteKpiData(context.siteId || 1, selectedPeriod).assSupImp <= 15 ? 'good' : 
                              getSiteKpiData(context.siteId || 1, selectedPeriod).assSupImp <= 25 ? 'warning' : 'critical',
                  period: getSiteKpiData(context.siteId || 1, selectedPeriod).period
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* KPIs Directeur anciens (optionnel) */}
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
                {(mockData.marginByActivity.reduce((sum, act) => sum + act.margin, 0) / mockData.marginByActivity.length).toFixed(1)}%
              </div>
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
                <span>Performance par Activité</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mockData.marginByActivity.map((activity, index) => (
                  <motion.div
                    key={activity.activity}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    <Card className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-700">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-sm">{activity.activity}</h3>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleZoomToActivity(index + 1, activity.activity)}
                            className="p-1"
                          >
                            <ArrowDown className="h-4 w-4 transform rotate-45" />
                          </Button>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-xs text-gray-600">Marge Réalisée</span>
                            <span className={`font-medium text-sm ${activity.margin >= activity.target ? 'text-green-600' : 'text-orange-500'}`}>
                              {activity.margin}%
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-xs text-gray-600">Volume Contacts</span>
                            <span className="font-medium text-sm">{activity.volume}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-xs text-gray-600">Objectif Marge</span>
                            <span className="text-sm text-gray-500">{activity.target}%</span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full transition-all duration-500 ${
                                activity.margin >= activity.target ? 'bg-green-500' : 'bg-orange-500'
                              }`}
                              style={{ width: `${Math.min(100, (activity.margin / activity.target) * 100)}%` }}
                            />
                          </div>
                          <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-gray-600">Ratio Encadrement</span>
                              <div className="flex items-center space-x-1">
                                <span className="text-sm font-medium">{activity.managementRatio.current}%</span>
                                <span className={`text-xs px-1 py-0.5 rounded ${
                                  activity.managementRatio.change < 0 ? 'text-green-600 bg-green-100' : 
                                  activity.managementRatio.change > 0 ? 'text-orange-600 bg-orange-100' : 'text-gray-600 bg-gray-100'
                                }`}>
                                  {activity.managementRatio.change > 0 ? '+' : ''}{activity.managementRatio.change}%
                                </span>
                              </div>
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              vs {activity.managementRatio.lastYear}% (N-1) • {activity.headcount.managers}M/{activity.headcount.agents}A
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
              
              {/* Section détaillée SFR Télévente */}
              {mockData.marginByActivity.find(activity => activity.activity === 'SFR Télévente')?.subActivities && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mt-6"
                >
                  <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200 flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-orange-600" />
                    <span>SFR Télévente - Détail par Sous-activité</span>
                  </h3>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {mockData.marginByActivity.find(activity => activity.activity === 'SFR Télévente')?.subActivities?.map((subActivity) => (
                      <SfrKpiCard key={subActivity.name} subActivity={subActivity} />
                    ))}
                  </div>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Section Bottom - Performance Encadrement et Support Efficiency */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Indicateur ratio d'encadrement consolidé */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>Performance Encadrement</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-indigo-600">{mockData.globalManagementRatio.current}%</div>
                    <div className="text-sm text-gray-600">Ratio Encadrement</div>
                    <div className={`text-sm mt-1 px-2 py-1 rounded ${
                      mockData.globalManagementRatio.change < 0 ? 'text-green-600 bg-green-100' : 'text-orange-600 bg-orange-100'
                    }`}>
                      {mockData.globalManagementRatio.change > 0 ? '+' : ''}{mockData.globalManagementRatio.change}% vs N-1
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-semibold text-gray-700 dark:text-gray-300">{mockData.globalManagementRatio.lastYear}%</div>
                    <div className="text-sm text-gray-600">Année Dernière</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-semibold text-blue-600">{mockData.globalManagementRatio.benchmark}%</div>
                    <div className="text-sm text-gray-600">Benchmark Industrie</div>
                  </div>
                </div>
                <div className="mt-4 text-center text-sm text-gray-600">
                  Effectifs: {mockData.globalManagementRatio.totalManagers} Managers • {mockData.globalManagementRatio.totalAgents} Agents
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Support Efficiency Card pour Directeur */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <SupportEfficiencyCard 
              data={{
                heuresAssistance: context.siteId === 1 ? 85 : 
                                 context.siteId === 2 ? 65 :
                                 context.siteId === 3 ? 45 : 
                                 context.siteId === 4 ? 120 : 75,
                heuresSupport: context.siteId === 1 ? 55 : 
                              context.siteId === 2 ? 42 :
                              context.siteId === 3 ? 32 : 
                              context.siteId === 4 ? 78 : 48,
                heuresImproductives: context.siteId === 1 ? 28 : 
                                    context.siteId === 2 ? 22 :
                                    context.siteId === 3 ? 18 : 
                                    context.siteId === 4 ? 35 : 24,
                heuresTotales: context.siteId === 1 ? 1520 : 
                              context.siteId === 2 ? 1280 :
                              context.siteId === 3 ? 980 : 
                              context.siteId === 4 ? 1820 : 1200,
                caParHeure: context.siteId === 1 ? 1420 : 
                           context.siteId === 2 ? 1280 :
                           context.siteId === 3 ? 1580 : 
                           context.siteId === 4 ? 1180 : 1350,
                etpEncadrementBase: context.siteId === 1 ? 4 : 
                                   context.siteId === 2 ? 3 :
                                   context.siteId === 3 ? 3 : 
                                   context.siteId === 4 ? 5 : 3,
                etpAgentTotal: context.siteId === 1 ? 42 : 
                              context.siteId === 2 ? 35 :
                              context.siteId === 3 ? 28 : 
                              context.siteId === 4 ? 48 : 35,
                ratioEncadrementSansAss: context.siteId === 1 ? 9.5 : 
                                        context.siteId === 2 ? 8.6 :
                                        context.siteId === 3 ? 10.7 : 
                                        context.siteId === 4 ? 10.4 : 8.6,
                period: context.period === 'W' ? 'Semaine' :
                       context.period === 'M' ? 'Mois' :
                       context.period === 'Q' ? 'Trimestre' : 'Année'
              }}
              className=""
            />
          </motion.div>
        </div>
      </div>

      {/* Assistant IA */}
      <SmartAiAssistant
        isOpen={isAiOpen}
        onClose={closeAssistant}
        role="Director"
        context={context}
        currentPageData={kpiData}
        onFilterSuggested={(filter) => {
          console.log('Filter suggested:', filter);
        }}
      />

      {/* Bouton flottant pour l'IA */}
      {!isAiOpen && (
        <button
          onClick={openAssistant}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-blue-600 hover:bg-blue-700 rounded-full shadow-lg flex items-center justify-center text-white transition-all duration-200"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </button>
      )}
    </div>
  );
}