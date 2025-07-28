import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  Award, 
  Phone,
  BarChart3,
  MessageCircle,
  Filter
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import AiAssistant from '../components/AiAssistant';
import ExtendedKpiSection from '../components/kpi/ExtendedKpiSection';
import { SupportEfficiencyCard } from '../components/kpi/SupportEfficiencyCard';

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

// Composant pour les KPIs étendus spécifiques au directeur
function DirectorExtendedKpis({ selectedSite, selectedPeriod, isLoading }: { selectedSite: string, selectedPeriod: string, isLoading: boolean }) {
  // Utilisation des mêmes KPIs que le CEO mais filtrés par site
  const extendedKpiData = [
    // Finance étendus (conversion MAD → EUR)
    { name: 'budget', label: 'Budget', value: 1438000, unit: 'EUR', domain: 'Finance', trend: 2.1, target: 1456000, status: 'good' as const },
    { name: 'revenue', label: 'Chiffres d\'Affaires', value: 1503600, unit: 'EUR', domain: 'Finance', trend: 4.5, target: 1438000, status: 'good' as const },
    { name: 'ca_vs_budget', label: 'CA / Budget', value: 1.045, unit: 'ratio', domain: 'Finance', trend: 2.3, target: 1.0, status: 'good' as const },
    { name: 'cm_budgeted', label: '% CM Budgeté', value: 30.0, unit: '%', domain: 'Finance', trend: 0, target: 30.0, status: 'good' as const },
    { name: 'cm_realized', label: '% CM Réalisé', value: 31.2, unit: '%', domain: 'Finance', trend: 3.8, target: 30.0, status: 'good' as const },
    { name: 'cm_gap', label: 'Écart % CM', value: 1.2, unit: '%', domain: 'Finance', trend: 3.8, status: 'good' as const },
    { name: 'ca_per_hour', label: 'CA / Heures Travaillées', value: 26.1, unit: 'EUR', domain: 'Finance', trend: 2.7, target: 25.5, status: 'good' as const },
    
    // RH étendus
    { name: 'hours_worked', label: 'Heures Travaillées', value: 5760, unit: 'hours', domain: 'RH', trend: 1.2, target: 5800, status: 'good' as const },
    { name: 'credit_hours', label: 'Dont Heures de Crédit', value: 185, unit: 'hours', domain: 'RH', trend: -2.1, target: 200, status: 'good' as const },
    { name: 'absenteeism_rate', label: 'Taux d\'Absentéisme', value: 6.8, unit: '%', domain: 'RH', trend: -1.2, target: 8.0, status: 'good' as const },
    { name: 'productivity_rate', label: 'Taux de Productivité', value: 87.3, unit: '%', domain: 'RH', trend: 2.1, target: 85.0, status: 'good' as const },
    { name: 'availability_rate', label: 'Taux de Disponibilité', value: 94.1, unit: '%', domain: 'RH', trend: 1.5, target: 92.0, status: 'good' as const }
  ];

  // Filtrer par site si sélectionné (simulation)
  const filteredKpis = selectedSite !== 'all' ? 
    extendedKpiData.map(kpi => ({
      ...kpi,
      // Ajuster les valeurs selon le site sélectionné
      value: getSiteSpecificValue(kpi.value, selectedSite, kpi.unit)
    })) : extendedKpiData;

  return (
    <div className="bg-gray-50 p-6 rounded-lg border-2 border-indigo-200">
      <div className="text-sm text-indigo-600 mb-4">
        📊 KPIs Étendus - {selectedSite === 'all' ? 'Tous les sites' : `Site ${selectedSite.charAt(0).toUpperCase() + selectedSite.slice(1)}`}
      </div>
      <ExtendedKpiSection 
        kpiData={filteredKpis}
        isLoading={isLoading}
      />
    </div>
  );
}

// Fonction pour ajuster les valeurs par site
function getSiteSpecificValue(baseValue: number, site: string, unit: string): number {
  const siteMultipliers: { [key: string]: number } = {
    palmier: 1.15,  // Site performant
    marina: 1.08,   // Site moyen+
    atlas: 0.92,    // Site en amélioration
    maarif: 0.85    // Site en développement
  };
  
  const multiplier = siteMultipliers[site] || 1.0;
  
  // Pour les pourcentages, appliquer une variation plus modérée
  if (unit === '%' || unit === 'ratio') {
    return Number((baseValue * (0.95 + (multiplier - 1) * 0.3)).toFixed(2));
  }
  
  return Math.round(baseValue * multiplier);
}

export default function DirectorDashboard() {
  const [selectedSite, setSelectedSite] = useState<string>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('month');
  const [showAiAssistant, setShowAiAssistant] = useState(false);

  // Simulated data for director dashboard
  const { data: directorData, isLoading } = useQuery({
    queryKey: ['director-kpis', selectedSite, selectedPeriod],
    queryFn: async () => {
      // Simulate API call with realistic director-level data
      return {
        finance: {
          revenue: {
            current: 2850000,
            forecast: 2700000,
            trend: [
              { month: 'Jan', actual: 2400000, forecast: 2500000 },
              { month: 'Fév', actual: 2650000, forecast: 2600000 },
              { month: 'Mar', actual: 2850000, forecast: 2700000 }
            ]
          },
          completion: { rate: 85.4, target: 90 },
          margin: {
            sites: [
              { site: 'Palmier', margin: 32.1 },
              { site: 'Marina', margin: 28.7 },
              { site: 'Maarif', margin: 35.2 }
            ]
          },
          staffing: {
            ratio: 1.12,
            availability: 78.3,
            productionLoss: 12.4
          }
        },
        hr: {
          turnover: {
            data: [
              { month: 'Jan', voluntary: 8.2, involuntary: 3.1 },
              { month: 'Fév', voluntary: 9.8, involuntary: 2.7 },
              { month: 'Mar', voluntary: 7.4, involuntary: 3.3 }
            ]
          },
          absenteeism: {
            rate: 6.8,
            trend: [
              { week: 'S1', rate: 7.2 },
              { week: 'S2', rate: 6.5 },
              { week: 'S3', rate: 6.8 },
              { week: 'S4', rate: 6.4 }
            ]
          }
        },
        quality: {
          csat: { score: 87.3, target: 85 },
          reit: { score: 92.1, target: 90 },
          benchmark: [
            { period: 'M-2', csat: 85.2, reit: 89.8 },
            { period: 'M-1', csat: 86.1, reit: 91.2 },
            { period: 'M', csat: 87.3, reit: 92.1 }
          ],
          bonusMalus: [
            { activity: 'Support Tech', score: 95, bonus: 150 },
            { activity: 'Vente', score: 88, bonus: 80 },
            { activity: 'Relation Client', score: 92, bonus: 120 }
          ]
        },
        televente: {
          caByActivity: [
            { activity: 'Outbound', ca: 450000 },
            { activity: 'Inbound', ca: 280000 },
            { activity: 'Cross-sell', ca: 320000 }
          ],
          leadRoi: {
            spending: [
              { month: 'Jan', leads: 45000, ca: 380000 },
              { month: 'Fév', leads: 52000, ca: 420000 },
              { month: 'Mar', leads: 48000, ca: 450000 }
            ]
          },
          conversion: { rate: 23.7, target: 25 }
        },
        copc: {
          radar: [
            { dimension: 'Leadership', score: 85 },
            { dimension: 'Planning', score: 78 },
            { dimension: 'Management', score: 82 },
            { dimension: 'People', score: 89 },
            { dimension: 'Process', score: 76 },
            { dimension: 'Technology', score: 88 },
            { dimension: 'Environment', score: 84 },
            { dimension: 'Continuous Improvement', score: 79 }
          ],
          compliance: { level: 'Conformite', color: '#10B981' }
        }
      };
    },
    staleTime: 5 * 60 * 1000
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  };

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 min-h-screen">
      {/* Header */}
      <motion.div 
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
            <BarChart3 className="h-10 w-10 text-primary" />
            Dashboard Directeur
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Vue d'ensemble opérationnelle complète - Tous sites et activités
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={selectedSite} onValueChange={setSelectedSite}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les sites</SelectItem>
              <SelectItem value="palmier">Palmier</SelectItem>
              <SelectItem value="marina">Marina</SelectItem>
              <SelectItem value="maarif">Maarif</SelectItem>
              <SelectItem value="atlas">Atlas</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Cette semaine</SelectItem>
              <SelectItem value="month">Ce mois</SelectItem>
              <SelectItem value="quarter">Ce trimestre</SelectItem>
              <SelectItem value="year">Cette année</SelectItem>
            </SelectContent>
          </Select>

          <Button 
            onClick={() => setShowAiAssistant(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Assistant IA
          </Button>
        </div>
      </motion.div>

      {/* Finance Section */}
      <motion.section {...fadeInUp} className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="h-6 w-6 text-green-600" />
          <h2 className="text-2xl font-bold text-green-700 dark:text-green-400">Finance</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* Revenue vs Forecast */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                Chiffre d'affaires vs Forecast
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={directorData?.finance.revenue.trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${(value/1000000).toFixed(1)}M€`} />
                  <Tooltip formatter={(value) => [`${(Number(value)/1000000).toFixed(2)}M€`, '']} />
                  <Area type="monotone" dataKey="forecast" stackId="1" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="actual" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.8} />
                </AreaChart>
              </ResponsiveContainer>
              <div className="mt-4 flex justify-between">
                <div>
                  <span className="text-2xl font-bold text-green-600">
                    {((directorData?.finance.revenue.current || 0)/1000000).toFixed(2)}M€
                  </span>
                  <p className="text-sm text-gray-500">Réalisé</p>
                </div>
                <div>
                  <span className="text-lg text-gray-600">
                    {((directorData?.finance.revenue.forecast || 0)/1000000).toFixed(2)}M€
                  </span>
                  <p className="text-sm text-gray-500">Objectif</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Completion Rate */}
          <Card>
            <CardHeader>
              <CardTitle>Taux de Complétude</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative w-32 h-32 mx-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Completed', value: directorData?.finance.completion.rate || 0 },
                        { name: 'Remaining', value: 100 - (directorData?.finance.completion.rate || 0) }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={60}
                      startAngle={90}
                      endAngle={-270}
                      dataKey="value"
                    >
                      <Cell fill="#10B981" />
                      <Cell fill="#E5E7EB" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {directorData?.finance.completion.rate}%
                    </div>
                    <div className="text-xs text-gray-500">
                      Target: {directorData?.finance.completion.target}%
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Margin by Site */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Marge par Site</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={directorData?.finance.margin.sites}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="site" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value}%`, 'Marge']} />
                  <Bar dataKey="margin" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </motion.section>

      {/* HR Section */}
      <motion.section {...fadeInUp} className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-6 w-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-blue-700 dark:text-blue-400">Ressources Humaines</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Turnover */}
          <Card>
            <CardHeader>
              <CardTitle>Turnover 12 mois</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={directorData?.hr.turnover.data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="voluntary" stackId="a" fill="#F59E0B" name="Volontaire" />
                  <Bar dataKey="involuntary" stackId="a" fill="#EF4444" name="Involontaire" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Absenteeism */}
          <Card>
            <CardHeader>
              <CardTitle>Taux d'Absentéisme</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={directorData?.hr.absenteeism.trend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value}%`, 'Absentéisme']} />
                  <Line type="monotone" dataKey="rate" stroke="#8B5CF6" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-4">
                <span className="text-2xl font-bold text-purple-600">
                  {directorData?.hr.absenteeism.rate}%
                </span>
                <p className="text-sm text-gray-500">Taux actuel</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.section>

      {/* Quality Section */}
      <motion.section {...fadeInUp} className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Award className="h-6 w-6 text-yellow-600" />
          <h2 className="text-2xl font-bold text-yellow-700 dark:text-yellow-400">Qualité</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* CSAT & REIT Gauges */}
          <Card>
            <CardHeader>
              <CardTitle>CSAT & REIT</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">
                  {directorData?.quality.csat.score}%
                </div>
                <p className="text-sm text-gray-500">CSAT (Target: {directorData?.quality.csat.target}%)</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {directorData?.quality.reit.score}%
                </div>
                <p className="text-sm text-gray-500">REIT (Target: {directorData?.quality.reit.target}%)</p>
              </div>
            </CardContent>
          </Card>

          {/* Benchmark */}
          <Card>
            <CardHeader>
              <CardTitle>Benchmark 3 mois</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={directorData?.quality.benchmark}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="csat" stroke="#10B981" name="CSAT" />
                  <Line type="monotone" dataKey="reit" stroke="#3B82F6" name="REIT" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Bonus/Malus */}
          <Card>
            <CardHeader>
              <CardTitle>Bonus par Activité</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {directorData?.quality.bonusMalus.map((item, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{item.activity}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={item.score >= 90 ? "default" : "secondary"}>
                        {item.score}%
                      </Badge>
                      <span className="text-green-600 font-semibold">+{item.bonus}€</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.section>

      {/* Televente Section */}
      <motion.section {...fadeInUp} className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Phone className="h-6 w-6 text-orange-600" />
          <h2 className="text-2xl font-bold text-orange-700 dark:text-orange-400">Télévente</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* CA by Activity */}
          <Card>
            <CardHeader>
              <CardTitle>CA par Activité</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={directorData?.televente.caByActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="activity" />
                  <YAxis tickFormatter={(value) => `${(value/1000)}k€`} />
                  <Tooltip formatter={(value) => [`${(Number(value)/1000).toFixed(0)}k€`, 'CA']} />
                  <Bar dataKey="ca" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Lead ROI */}
          <Card>
            <CardHeader>
              <CardTitle>Dépense Lead vs CA</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={directorData?.televente.leadRoi.spending}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="leads" fill="#94A3B8" />
                  <Line type="monotone" dataKey="ca" stroke="#F59E0B" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Conversion Rate */}
          <Card>
            <CardHeader>
              <CardTitle>Taux de Transformation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-4xl font-bold text-orange-600">
                  {directorData?.televente.conversion.rate}%
                </div>
                <p className="text-sm text-gray-500">
                  Target: {directorData?.televente.conversion.target}%
                </p>
                <div className="mt-4 w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-orange-600 h-3 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${((directorData?.televente.conversion.rate || 0) / (directorData?.televente.conversion.target || 100)) * 100}%`
                    }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.section>

      {/* COPC Section */}
      <motion.section {...fadeInUp} className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-6 w-6 text-purple-600" />
          <h2 className="text-2xl font-bold text-purple-700 dark:text-purple-400">COPC CX V7</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Radar Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Radar COPC 8 Dimensions</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={directorData?.copc.radar}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 12 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar
                    name="Score"
                    dataKey="score"
                    stroke="#8B5CF6"
                    fill="#8B5CF6"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Compliance Badge */}
          <Card>
            <CardHeader>
              <CardTitle>Niveau de Conformité</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="mb-6">
                <Badge 
                  className="text-2xl px-6 py-3"
                  style={{ backgroundColor: directorData?.copc.compliance.color }}
                >
                  {directorData?.copc.compliance.level}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {directorData?.copc.radar.map((item, index) => (
                  <div key={index} className="flex justify-between">
                    <span className="truncate">{item.dimension.split(' ')[0]}</span>
                    <span className="font-semibold">{item.score}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.section>

      {/* 🆕 Section KPIs Finance & RH Étendus pour Directeur */}
      <motion.section {...fadeInUp} className="space-y-6 mt-8">
        <div className="flex items-center gap-2 mb-6">
          <DollarSign className="h-6 w-6 text-indigo-600" />
          <h2 className="text-2xl font-bold text-indigo-700 dark:text-indigo-400">KPIs Finance & RH Détaillés</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* KPIs étendus Finance & RH */}
          <div className="bg-blue-50 p-6 rounded-lg border-2 border-blue-300 min-h-[400px]">
            <div className="text-lg font-bold text-blue-800 mb-4">
              🔍 KPIs Étendus pour {selectedSite === 'all' ? 'Tous les sites' : `Site ${selectedSite.charAt(0).toUpperCase() + selectedSite.slice(1)}`}
            </div>
            
            <DirectorExtendedKpis 
              selectedSite={selectedSite}
              selectedPeriod={selectedPeriod}
              isLoading={isLoading}
            />
          </div>
          
          {/* Support Efficiency Card */}
          <SupportEfficiencyCard 
            data={{
              heuresAssistance: selectedSite === 'palmier' ? 120 : 
                               selectedSite === 'marina' ? 95 :
                               selectedSite === 'maarif' ? 75 : 
                               selectedSite === 'all' ? 285 : 85,
              heuresSupport: selectedSite === 'palmier' ? 85 : 
                            selectedSite === 'marina' ? 65 :
                            selectedSite === 'maarif' ? 45 : 
                            selectedSite === 'all' ? 180 : 55,
              heuresImproductives: selectedSite === 'palmier' ? 45 : 
                                  selectedSite === 'marina' ? 32 :
                                  selectedSite === 'maarif' ? 25 : 
                                  selectedSite === 'all' ? 95 : 28,
              heuresTotales: selectedSite === 'palmier' ? 1680 : 
                            selectedSite === 'marina' ? 1420 :
                            selectedSite === 'maarif' ? 1250 : 
                            selectedSite === 'all' ? 5200 : 1380,
              caParHeure: selectedSite === 'palmier' ? 1420 : 
                         selectedSite === 'marina' ? 1280 :
                         selectedSite === 'maarif' ? 1380 : 
                         selectedSite === 'all' ? 1350 : 1320,
              etpEncadrementBase: selectedSite === 'palmier' ? 4 : 
                                 selectedSite === 'marina' ? 3 :
                                 selectedSite === 'maarif' ? 3 : 
                                 selectedSite === 'all' ? 12 : 3,
              etpAgentTotal: selectedSite === 'palmier' ? 45 : 
                            selectedSite === 'marina' ? 38 :
                            selectedSite === 'maarif' ? 32 : 
                            selectedSite === 'all' ? 142 : 35,
              ratioEncadrementSansAss: selectedSite === 'palmier' ? 8.9 : 
                                      selectedSite === 'marina' ? 7.9 :
                                      selectedSite === 'maarif' ? 9.4 : 
                                      selectedSite === 'all' ? 8.5 : 8.6,
              period: selectedPeriod === 'week' ? 'Semaine' :
                     selectedPeriod === 'month' ? 'Mois actuel' :
                     selectedPeriod === 'quarter' ? 'Trimestre' : 'Année'
            }}
            className=""
          />
        </div>
      </motion.section>

      {/* AI Assistant Drawer */}
      {showAiAssistant && (
        <AiAssistant 
          isOpen={showAiAssistant}
          onClose={() => setShowAiAssistant(false)}
          context={{
            data: directorData,
            site: selectedSite,
            period: selectedPeriod
          }}
        />
      )}
    </div>
  );
}