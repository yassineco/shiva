import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Building2, Target, BarChart3, Users, ArrowDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { useGetKpiByRole } from '../../hooks/useGetKpiByRole';
import { HierarchyFilter } from '../../components/hierarchy/HierarchyFilter';
import { ContextZoomBar } from '../../components/hierarchy/ContextZoomBar';
import { KpiContext } from '../../types/hierarchy';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { useLocation } from 'wouter';
import { RoleSwitcher } from '../../components/hierarchy/RoleSwitcher';
import { SmartAiAssistant, useSmartAiAssistant } from '../../components/ai/SmartAiAssistant';

export default function CeoDashboard() {
  const [, setLocation] = useLocation();
  const { isOpen: isAiOpen, openAssistant, closeAssistant } = useSmartAiAssistant();
  const [context, setContext] = useState<KpiContext>({
    role: 'CEO',
    period: 'M'
  });

  const { data: kpiData, isLoading } = useGetKpiByRole('CEO', context);

  const handleZoomToSite = (siteId: number, siteName: string) => {
    setLocation(`/director/overview?siteId=${siteId}`);
  };

  const handleNavigate = (level: string, newContext: Partial<KpiContext>) => {
    setContext(prev => ({ ...prev, ...newContext }));
    if (newContext.role === 'Director') {
      setLocation('/director/overview');
    }
  };

  // Données simulées pour le CEO
  const mockData = {
    globalRevenue: 45800000,
    consolidatedMargin: 28.5,
    topSites: [
      { site: 'Palmier', performance: 95.2, revenue: 15200000 },
      { site: 'Marina', performance: 92.8, revenue: 13800000 },
      { site: 'Atlas', performance: 89.1, revenue: 12100000 },
      { site: 'Maarif', performance: 87.3, revenue: 4700000 }
    ],
    roi: 34.2,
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="p-6 space-y-6">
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
          <div className="flex items-center space-x-2">
            <Building2 className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-800 dark:text-gray-200">SHIVA</span>
          </div>
        </motion.div>

        {/* Simulateur de rôle pour le développement */}
        <RoleSwitcher />

        {/* Navigation contextuelle */}
        <ContextZoomBar context={context} onNavigate={handleNavigate} />

        {/* Filtres hiérarchiques */}
        <HierarchyFilter role="CEO" context={context} onChange={setContext} />

        {/* KPIs Globaux */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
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
              <CardTitle className="text-sm font-medium">ROI Global</CardTitle>
              <BarChart3 className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockData.roi}%</div>
              <p className="text-xs opacity-80">Excellence opérationnelle</p>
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                <ResponsiveContainer width="100%" height={300}>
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
                <ResponsiveContainer width="100%" height={300}>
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

        {/* Top Sites Performance */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Performance par Site</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {mockData.topSites.map((site, index) => (
                  <motion.div
                    key={site.site}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    <Card className="cursor-pointer hover:shadow-lg transition-shadow bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-700">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-lg">{site.site}</h3>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleZoomToSite(index + 1, site.site)}
                            className="p-1"
                          >
                            <ArrowDown className="h-4 w-4 transform rotate-45" />
                          </Button>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Complétude Budget</span>
                            <span className="font-medium">{site.performance}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">CA Réalisé</span>
                            <span className="font-medium">{(site.revenue / 1000000).toFixed(1)}M€</span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mt-2">
                            <div 
                              className={`h-2 rounded-full transition-all duration-500 ${
                                site.performance >= 100 ? 'bg-green-500' : 
                                site.performance >= 80 ? 'bg-blue-600' : 'bg-orange-500'
                              }`}
                              style={{ width: `${Math.min(100, site.performance)}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>Budget: {((site.revenue / 1000000) / (site.performance / 100)).toFixed(1)}M€</span>
                            <span>{site.performance >= 100 ? 'Objectif atteint' : `${(100 - site.performance).toFixed(1)}% restant`}</span>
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
      </div>

      {/* Assistant IA */}
      <SmartAiAssistant
        isOpen={isAiOpen}
        onClose={closeAssistant}
        role="CEO"
        context={context}
        currentPageData={kpiData}
        onFilterSuggested={(filter) => {
          console.log('Filter suggested:', filter);
          // Appliquer le filtre suggéré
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