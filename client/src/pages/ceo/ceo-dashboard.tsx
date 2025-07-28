import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Building2, Target, BarChart3, Users, ArrowDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { useGetKpiByRole } from '../../hooks/useGetKpiByRole';
import { useRealisticCeoKpis, useActivityMapping } from '../../hooks/useRealisticKpis';
import { MappingOverview } from '../../components/mapping/MappingOverview';
import { HierarchyFilter } from '../../components/hierarchy/HierarchyFilter';
import { ContextZoomBar } from '../../components/hierarchy/ContextZoomBar';
import { KpiContext } from '../../types/hierarchy';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { useLocation } from 'wouter';

import { SmartAiAssistant, useSmartAiAssistant } from '../../components/ai/SmartAiAssistant-simple';
import { MarocPerformanceCard } from '../../components/ceo/MarocPerformanceCard';
import { FinanceKpiCard } from '../../components/kpi/FinanceKpiCard';
import { ContribMarginCard } from '../../components/kpi/ContribMarginCard';
import { WorkloadEfficiencyCard } from '../../components/kpi/WorkloadEfficiencyCard';
import { WorkforceKpiCard } from '../../components/kpi/WorkforceKpiCard';
import { StaffingStructureCard } from '../../components/kpi/StaffingStructureCard';
import { SupportEfficiencyCard } from '../../components/kpi/SupportEfficiencyCard';
import { PeriodFilter, type PeriodType, getFinancialDataByPeriod, PERIOD_OPTIONS } from '../../components/filters/PeriodFilter';

export default function CeoDashboard() {
  const [, setLocation] = useLocation();
  const { isOpen: isAiOpen, openAssistant, closeAssistant } = useSmartAiAssistant();
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('current-month');
  const [context, setContext] = useState<KpiContext>({
    role: 'CEO',
    period: 'M',
    siteId: undefined, // CEO commence avec vue globale
    activityId: undefined
  });

  const { data: kpiData, isLoading } = useGetKpiByRole('CEO', context);
  const { data: realisticData, isLoading: isRealisticLoading } = useRealisticCeoKpis();
  const { data: mappingData } = useActivityMapping();

  const handleZoomToSite = (siteName: string) => {
    // Mapper les noms de sites vers leurs IDs
    const siteIdMap: { [key: string]: number } = {
      'Palmier': 1,
      'Marina': 2, 
      'Maarif': 3,
      'Atlas': 4
    };
    
    const siteId = siteIdMap[siteName];
    if (siteId) {
      setLocation(`/director/overview?siteId=${siteId}&siteName=${encodeURIComponent(siteName)}`);
    }
  };

  const handleNavigate = (level: string, newContext: Partial<KpiContext>) => {
    setContext(prev => ({ ...prev, ...newContext }));
    if (newContext.role === 'Director') {
      setLocation('/director/overview');
    }
  };

  // Données détaillées des sites pour le composant SitePerformanceCard avec KPIs étendus
  const sitePerformanceData = [
    {
      name: 'Palmier',
      completudeBudget: 95.2,
      caRealise: 1382000, // en euros
      budget: 1456000,
      ratioEncadrement: 12.5,
      ratioEncadrementN1: 14.2,
      effectifManagers: 28,
      effectifAgents: 196,
      performance: 95.2,
      trend: 'up' as const
    },
    {
      name: 'Marina',
      completudeBudget: 102.3,
      caRealise: 1166000, // en euros
      budget: 1137500,
      ratioEncadrement: 11.8,
      ratioEncadrementN1: 13.1,
      effectifManagers: 22,
      effectifAgents: 164,
      performance: 102.3,
      trend: 'up' as const
    },
    {
      name: 'Atlas',
      completudeBudget: 89.1,
      caRealise: 1101000, // en euros
      budget: 1235500,
      ratioEncadrement: 13.2,
      ratioEncadrementN1: 12.8,
      effectifManagers: 18,
      effectifAgents: 118,
      performance: 89.1,
      trend: 'stable' as const
    },
    {
      name: 'Maarif',
      completudeBudget: 87.3,
      caRealise: 427500, // en euros
      budget: 489500,
      ratioEncadrement: 15.1,
      ratioEncadrementN1: 16.3,
      effectifManagers: 12,
      effectifAgents: 67,
      performance: 87.3,
      trend: 'up' as const
    }
  ];

  // Données consolidées Maroc (somme de tous les sites)
  const marocData = {
    completudeBudget: 93.8, // Moyenne pondérée
    caRealise: sitePerformanceData.reduce((sum, site) => sum + site.caRealise, 0), // 45.8M€
    budget: sitePerformanceData.reduce((sum, site) => sum + site.budget, 0), // 48.325M€
    ratioEncadrement: 12.8, // Moyenne pondérée des 4 sites
    ratioEncadrementN1: 12.9, // Moyenne N-1
    effectifManagers: sitePerformanceData.reduce((sum, site) => sum + site.effectifManagers, 0), // 80
    effectifAgents: sitePerformanceData.reduce((sum, site) => sum + site.effectifAgents, 0), // 566
    trend: 'up' as const
  };

  // Données simulées pour le CEO avec ratios d'encadrement
  const mockData = {
    globalRevenue: 45800000,
    consolidatedMargin: 28.5,
    topSites: [
      { 
        site: 'Palmier', 
        performance: 95.2, 
        revenue: 15200000,
        managementRatio: {
          current: 12.5,
          lastYear: 14.2,
          change: -1.7,
          trend: 'improving'
        },
        headcount: { managers: 28, agents: 196 }
      },
      { 
        site: 'Marina', 
        performance: 92.8, 
        revenue: 13800000,
        managementRatio: {
          current: 11.8,
          lastYear: 13.9,
          change: -2.1,
          trend: 'improving'
        },
        headcount: { managers: 22, agents: 164 }
      },
      { 
        site: 'Atlas', 
        performance: 89.1, 
        revenue: 12100000,
        managementRatio: {
          current: 13.2,
          lastYear: 12.8,
          change: +0.4,
          trend: 'stable'
        },
        headcount: { managers: 18, agents: 118 }
      },
      { 
        site: 'Maarif', 
        performance: 87.3, 
        revenue: 4700000,
        managementRatio: {
          current: 15.1,
          lastYear: 16.3,
          change: -1.2,
          trend: 'improving'
        },
        headcount: { managers: 12, agents: 67 }
      }
    ],
    roi: 34.2,
    globalManagementRatio: {
      current: 12.9,
      lastYear: 14.1,
      change: -1.2,
      trend: 'improving',
      totalManagers: 80,
      totalAgents: 545,
      benchmark: 10.5
    },
    copcRadar: {
      Leadership: 85,
      Planning: 92,
      Management: 88,
      People: 90,
      Process: 86,
      Technology: 83,
      Environment: 91,
      ContinuousImprovement: 87
    }
  };

  const revenueData = [
    { month: 'Jan', revenue: 3800000, forecast: 3900000 },
    { month: 'Fév', revenue: 4100000, forecast: 4000000 },
    { month: 'Mar', revenue: 4300000, forecast: 4200000 },
    { month: 'Avr', revenue: 4500000, forecast: 4400000 },
    { month: 'Mai', revenue: 4200000, forecast: 4300000 },
    { month: 'Juin', revenue: 4800000, forecast: 4600000 }
  ];

  const radarData = Object.entries(mockData.copcRadar).map(([dimension, value]) => ({
    dimension,
    value,
    fullMark: 100
  }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // 🆕 Mock data for extended KPIs
  const extendedKpiData = [
    // Finance étendus
    { name: 'budget', label: 'Budget', value: 1580000, unit: 'MAD', domain: 'Finance', trend: 2.1, target: 1600000, status: 'good' as const },
    { name: 'revenue', label: 'Chiffres d\'Affaires', value: 1652000, unit: 'MAD', domain: 'Finance', trend: 4.5, target: 1580000, status: 'good' as const },
    { name: 'ca_vs_budget', label: 'CA / Budget', value: 1.045, unit: 'ratio', domain: 'Finance', trend: 2.3, target: 1.0, status: 'good' as const },
    { name: 'cm_budgeted', label: '% CM Budgeté', value: 30.0, unit: '%', domain: 'Finance', trend: 0, target: 30.0, status: 'good' as const },
    { name: 'cm_realized', label: '% CM Réalisé', value: 31.2, unit: '%', domain: 'Finance', trend: 3.8, target: 30.0, status: 'good' as const },
    { name: 'cm_gap', label: 'Écart % CM', value: 1.2, unit: '%', domain: 'Finance', trend: 3.8, status: 'good' as const },
    { name: 'ca_per_hour', label: 'CA / Heures Travaillées', value: 287, unit: 'MAD', domain: 'Finance', trend: 2.7, target: 280, status: 'good' as const },
    
    // RH étendus
    { name: 'hours_worked', label: 'Heures Travaillées', value: 5760, unit: 'hours', domain: 'RH', trend: 1.2, target: 5800, status: 'good' as const },
    { name: 'credit_hours', label: 'Dont Heures de Crédit', value: 185, unit: 'hours', domain: 'RH', trend: -2.1, target: 200, status: 'warning' as const },
    { name: 'absenteeism_rate', label: 'Taux d\'Absence', value: 6.8, unit: '%', domain: 'RH', trend: -1.5, target: 8.0, status: 'good' as const },
    { name: 'productivity_rate', label: 'Taux de Productivité', value: 84.2, unit: '%', domain: 'RH', trend: 2.9, target: 80.0, status: 'good' as const },
    { name: 'availability_rate', label: 'Taux de Dispo', value: 93.1, unit: '%', domain: 'RH', trend: 1.8, target: 90.0, status: 'good' as const }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="p-4 sm:p-6 pt-16 lg:pt-6 space-y-4 sm:space-y-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Vue Exécutive CEO
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Pilotage stratégique global - Vision consolidée
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Building2 className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold text-gray-800 dark:text-gray-200">SHIVA</span>
            </div>
            <a href="/kpis/extended" className="no-underline">
              <Button variant="outline" className="bg-green-50 border-green-200 hover:bg-green-100 text-green-700">
                📊 KPIs Étendus
              </Button>
            </a>
          </div>
        </motion.div>

        {/* Navigation contextuelle */}
        <ContextZoomBar context={context} onNavigate={handleNavigate} />

        {/* Filtre de période */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <PeriodFilter 
            value={selectedPeriod}
            onChange={setSelectedPeriod}
            className="mb-4"
          />
        </motion.div>

        {/* 🌍 MAROC - Performance Financière Consolidée */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="h-5 w-5 text-blue-600" />
                <span>Performance Financière - Maroc</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Première ligne - 4 composants principaux */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
                {/* Composant Finance compact */}
                <FinanceKpiCard 
                  data={{
                    title: "Réalisation Budget",
                    ...getFinancialDataByPeriod(selectedPeriod),
                    currency: 'EUR',
                    period: PERIOD_OPTIONS[selectedPeriod]
                  }}
                  className=""
                />
                
                {/* Composant Marge Contributive */}
                <ContribMarginCard 
                  data={{
                    budgeted: 28.5,
                    realized: selectedPeriod === 'current-month' ? 30.2 : 
                              selectedPeriod === 'last-month' ? 32.1 :
                              selectedPeriod === 'current-quarter' ? 29.8 :
                              selectedPeriod === 'current-semester' ? 31.4 : 30.8,
                    period: PERIOD_OPTIONS[selectedPeriod]
                  }}
                  className=""
                />
                
                {/* Composant Efficacité Workload */}
                <WorkloadEfficiencyCard 
                  data={{
                    heuresTravaillees: selectedPeriod === 'current-month' ? 1020 : 
                                       selectedPeriod === 'last-month' ? 1180 :
                                       selectedPeriod === 'current-quarter' ? 3150 :
                                       selectedPeriod === 'current-semester' ? 6300 : 12600,
                    heuresCredit: selectedPeriod === 'current-month' ? 85 : 
                                  selectedPeriod === 'last-month' ? 180 :
                                  selectedPeriod === 'current-quarter' ? 420 :
                                  selectedPeriod === 'current-semester' ? 850 : 1700,
                    caParHeure: selectedPeriod === 'current-month' ? 1350 : 
                                selectedPeriod === 'last-month' ? 1210 :
                                selectedPeriod === 'current-quarter' ? 1280 :
                                selectedPeriod === 'current-semester' ? 1300 : 1250,
                    period: PERIOD_OPTIONS[selectedPeriod]
                  }}
                  seuilRentabilite={1200}
                  className=""
                />
                
                {/* Composant Indicateurs RH */}
                <WorkforceKpiCard 
                  data={{
                    tauxAbsence: selectedPeriod === 'current-month' ? 2.5 : 
                                 selectedPeriod === 'last-month' ? 5.8 :
                                 selectedPeriod === 'current-quarter' ? 3.2 :
                                 selectedPeriod === 'current-semester' ? 4.1 : 3.8,
                    tauxProductivite: selectedPeriod === 'current-month' ? 92.0 : 
                                      selectedPeriod === 'last-month' ? 88.0 :
                                      selectedPeriod === 'current-quarter' ? 90.5 :
                                      selectedPeriod === 'current-semester' ? 89.2 : 91.1,
                    tauxDisponibilite: selectedPeriod === 'current-month' ? 14.0 : 
                                       selectedPeriod === 'last-month' ? 22.0 :
                                       selectedPeriod === 'current-quarter' ? 16.8 :
                                       selectedPeriod === 'current-semester' ? 18.5 : 15.2,
                    period: PERIOD_OPTIONS[selectedPeriod]
                  }}
                  className=""
                />
              </div>
              
              {/* Deuxième ligne - 2 composants centrés */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
                <StaffingStructureCard 
                  data={{
                    etpAgent: selectedPeriod === 'current-month' ? 142 : 
                              selectedPeriod === 'last-month' ? 156 :
                              selectedPeriod === 'current-quarter' ? 148 :
                              selectedPeriod === 'current-semester' ? 151 : 145,
                    etpEncadrement: selectedPeriod === 'current-month' ? 12 : 
                                    selectedPeriod === 'last-month' ? 15 :
                                    selectedPeriod === 'current-quarter' ? 14 :
                                    selectedPeriod === 'current-semester' ? 14 : 13,
                    ratioEncadrementN1: selectedPeriod === 'current-month' ? 8.2 : 
                                        selectedPeriod === 'last-month' ? 9.1 :
                                        selectedPeriod === 'current-quarter' ? 8.8 :
                                        selectedPeriod === 'current-semester' ? 9.0 : 8.6,
                    period: PERIOD_OPTIONS[selectedPeriod]
                  }}
                  className=""
                />
                
                <SupportEfficiencyCard 
                  data={{
                    heuresAssistance: selectedPeriod === 'current-month' ? 285 : 
                                      selectedPeriod === 'last-month' ? 340 :
                                      selectedPeriod === 'current-quarter' ? 920 :
                                      selectedPeriod === 'current-semester' ? 1850 : 3680,
                    heuresSupport: selectedPeriod === 'current-month' ? 180 : 
                                   selectedPeriod === 'last-month' ? 220 :
                                   selectedPeriod === 'current-quarter' ? 590 :
                                   selectedPeriod === 'current-semester' ? 1200 : 2380,
                    heuresImproductives: selectedPeriod === 'current-month' ? 95 : 
                                         selectedPeriod === 'last-month' ? 140 :
                                         selectedPeriod === 'current-quarter' ? 380 :
                                         selectedPeriod === 'current-semester' ? 750 : 1520,
                    heuresTotales: selectedPeriod === 'current-month' ? 5200 : 
                                   selectedPeriod === 'last-month' ? 5800 :
                                   selectedPeriod === 'current-quarter' ? 16200 :
                                   selectedPeriod === 'current-semester' ? 32800 : 65200,
                    caParHeure: selectedPeriod === 'current-month' ? 1350 : 
                                selectedPeriod === 'last-month' ? 1280 :
                                selectedPeriod === 'current-quarter' ? 1320 :
                                selectedPeriod === 'current-semester' ? 1300 : 1290,
                    etpEncadrementBase: selectedPeriod === 'current-month' ? 12 : 
                                        selectedPeriod === 'last-month' ? 15 :
                                        selectedPeriod === 'current-quarter' ? 14 :
                                        selectedPeriod === 'current-semester' ? 14 : 13,
                    etpAgentTotal: selectedPeriod === 'current-month' ? 142 : 
                                   selectedPeriod === 'last-month' ? 156 :
                                   selectedPeriod === 'current-quarter' ? 148 :
                                   selectedPeriod === 'current-semester' ? 151 : 145,
                    ratioEncadrementSansAss: selectedPeriod === 'current-month' ? 8.5 : 
                                             selectedPeriod === 'last-month' ? 9.6 :
                                             selectedPeriod === 'current-quarter' ? 9.5 :
                                             selectedPeriod === 'current-semester' ? 9.3 : 9.0,
                    period: PERIOD_OPTIONS[selectedPeriod]
                  }}
                  className=""
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* KPIs Globaux */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">CA Global</CardTitle>
              <TrendingUp className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(mockData.globalRevenue / 1000000).toFixed(1)}M€</div>
              <p className="text-xs opacity-80">+12.5% vs N-1</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Marge Consolidée</CardTitle>
              <Target className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockData.consolidatedMargin}%</div>
              <p className="text-xs opacity-80">+2.1% vs objectif</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Effectifs Totaux</CardTitle>
              <Users className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">80M / 545A</div>
              <p className="text-xs opacity-80">625 collaborateurs</p>
              {/* Explication détaillée */}
              <div className="mt-3 p-2 bg-white/10 rounded border border-white/20">
                <div className="text-xs space-y-1">
                  <div className="font-medium">Répartition :</div>
                  <div>• <span className="font-semibold">80 Managers</span> (encadrement)</div>
                  <div>• <span className="font-semibold">545 Agents</span> (opérationnels)</div>
                  <div className="text-white/90 font-medium mt-1 pt-1 border-t border-white/20">
                    Ratio d'encadrement : 1 manager pour 7 agents
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">COPC Score</CardTitle>
              <BarChart3 className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">87.5</div>
              <p className="text-xs opacity-80">Certification maintenue</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Performance par Site (DEUXIÈME PRIORITÉ) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="h-5 w-5" />
                <span>👥 Performance par Site</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {sitePerformanceData.map((site) => (
                  <motion.div
                    key={site.name}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => handleZoomToSite(site.name)}
                    className="cursor-pointer"
                  >
                    <Card className={`hover:shadow-lg transition-all duration-300 ${
                      site.trend === 'up' ? 'border-green-200' : 'border-gray-200'
                    }`}>
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h3 className="font-bold text-lg">{site.name}</h3>
                            <Badge variant={site.completudeBudget >= 100 ? 'default' : 'secondary'}>
                              {site.completudeBudget.toFixed(1)}%
                            </Badge>
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>CA Réalisé:</span>
                              <span className="font-bold text-green-600">
                                {(site.caRealise / 1000).toFixed(0)}K€
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Budget:</span>
                              <span>{(site.budget / 1000).toFixed(0)}K€</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Ratio Encad.:</span>
                              <span className={
                                site.ratioEncadrement < site.ratioEncadrementN1 ? 'text-green-600' : 'text-orange-600'
                              }>
                                {site.ratioEncadrement}%
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Effectifs:</span>
                              <span>{site.effectifManagers}M / {site.effectifAgents}A</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>



        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Revenue Trend */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Évolution du CA (6 mois)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M€`} />
                    <Tooltip formatter={(value: any) => [`${(value / 1000000).toFixed(1)}M€`, '']} />
                    <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="forecast" stroke="#ef4444" fill="transparent" strokeDasharray="5 5" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* COPC Radar */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>COPC Radar Global</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="dimension" className="text-xs" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} className="text-xs" />
                    <Radar dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>



        {/* Indicateur global du ratio d'encadrement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200 dark:border-purple-700">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-purple-700 dark:text-purple-300">
                <Users className="h-5 w-5" />
                <span>Ratio d'Encadrement Global</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="col-span-1">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-700 dark:text-purple-300">
                      {mockData.globalManagementRatio.current}%
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Ratio Actuel</div>
                    <div className={`text-sm mt-1 px-2 py-1 rounded-full inline-block ${
                      mockData.globalManagementRatio.change < 0 ? 'text-green-700 bg-green-100' : 'text-orange-700 bg-orange-100'
                    }`}>
                      {mockData.globalManagementRatio.change > 0 ? '+' : ''}{mockData.globalManagementRatio.change}% vs N-1
                    </div>
                  </div>
                </div>
                <div className="col-span-1">
                  <div className="text-center">
                    <div className="text-2xl font-semibold text-gray-700 dark:text-gray-300">
                      {mockData.globalManagementRatio.lastYear}%
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Année Dernière</div>
                  </div>
                </div>
                <div className="col-span-1">
                  <div className="text-center">
                    <div className="text-2xl font-semibold text-blue-600 dark:text-blue-400">
                      {mockData.globalManagementRatio.benchmark}%
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Benchmark</div>
                  </div>
                </div>
                <div className="col-span-1">
                  <div className="text-center">
                    <div className="text-lg font-medium text-gray-700 dark:text-gray-300">
                      {mockData.globalManagementRatio.totalManagers}M / {mockData.globalManagementRatio.totalAgents}A
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Effectifs Totaux</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>


      </div>

      {/* Assistant IA */}
      <SmartAiAssistant />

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