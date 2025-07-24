import { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, MapPin, Users, Briefcase, TrendingUp, DollarSign, Target, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { useRealisticCeoKpis, useRealisticDirectorKpis, useActivityMapping } from '../hooks/useRealisticKpis';
import { MappingOverview } from '../components/mapping/MappingOverview';
import { SfrKpiCard } from '../components/sfr/SfrKpiCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function RealisticDemo() {
  const [selectedBU, setSelectedBU] = useState<string>('ATLAS');
  const [selectedView, setSelectedView] = useState<'ceo' | 'director'>('ceo');
  
  const { data: ceoData, isLoading: isCeoLoading } = useRealisticCeoKpis();
  const { data: directorData, isLoading: isDirectorLoading } = useRealisticDirectorKpis('month', selectedBU);
  const { data: mappingData, isLoading: isMappingLoading } = useActivityMapping();

  if (isCeoLoading || isDirectorLoading || isMappingLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-12 bg-gray-200 rounded w-96"></div>
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            SHIVA - Données Réalistes Intégrées
          </h1>
          <p className="text-lg text-gray-600 mb-6">
            Dashboard basé sur le mapping d'activité authentique avec {mappingData?.totalJobcodes} jobcodes actifs
          </p>
          
          <div className="flex justify-center space-x-4">
            <Button
              variant={selectedView === 'ceo' ? 'default' : 'outline'}
              onClick={() => setSelectedView('ceo')}
              className="flex items-center space-x-2"
            >
              <Building2 className="h-4 w-4" />
              <span>Vue CEO</span>
            </Button>
            <Button
              variant={selectedView === 'director' ? 'default' : 'outline'}
              onClick={() => setSelectedView('director')}
              className="flex items-center space-x-2"
            >
              <Target className="h-4 w-4" />
              <span>Vue Directeur</span>
            </Button>
          </div>
        </motion.div>

        {/* CEO View */}
        {selectedView === 'ceo' && ceoData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* KPIs Globaux */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-3xl font-bold">
                        {(ceoData.globalRevenue / 1000000).toFixed(1)}M€
                      </div>
                      <div className="text-sm opacity-90">CA Global</div>
                    </div>
                    <DollarSign className="h-8 w-8 opacity-80" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-3xl font-bold">{ceoData.consolidatedMargin}%</div>
                      <div className="text-sm opacity-90">Marge Consolidée</div>
                    </div>
                    <TrendingUp className="h-8 w-8 opacity-80" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="text-3xl font-bold">80M / 545A</div>
                      <div className="text-sm opacity-90">Effectif Total : {ceoData.totalHeadcount}</div>
                      {/* Explication détaillée inline */}
                      <div className="mt-3 p-2 bg-white/10 rounded border border-white/20">
                        <div className="text-xs space-y-1">
                          <div className="font-medium">Répartition organisationnelle :</div>
                          <div>• <span className="font-semibold">80 Managers</span> (personnel d'encadrement)</div>
                          <div>• <span className="font-semibold">545 Agents</span> (personnel opérationnel)</div>
                          <div className="text-white/90 font-medium mt-1 pt-1 border-t border-white/20">
                            🎯 Ratio optimal : 1 manager pour 7 agents (12.8%)
                          </div>
                        </div>
                      </div>
                    </div>
                    <Users className="h-8 w-8 opacity-80 ml-4" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-3xl font-bold">{ceoData.averageSatisfaction}/5</div>
                      <div className="text-sm opacity-90">Satisfaction Moy.</div>
                    </div>
                    <Zap className="h-8 w-8 opacity-80" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Performance par BU - Graphiques améliorés */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5 text-blue-600" />
                    <span>Performance & CA par BU</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={ceoData.topSites} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis 
                        dataKey="site" 
                        tick={{ fontSize: 12 }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis yAxisId="left" orientation="left" tick={{ fontSize: 12 }} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                      <Tooltip 
                        formatter={(value, name) => [
                          name === 'revenue' ? `${(value as number / 1000000).toFixed(1)}M€` : `${value}%`,
                          name === 'revenue' ? 'Chiffre d\'Affaires' : 'Performance'
                        ]}
                        labelStyle={{ color: '#374151' }}
                        contentStyle={{ 
                          backgroundColor: '#f9fafb', 
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar 
                        yAxisId="left"
                        dataKey="performance" 
                        fill="#3B82F6" 
                        name="Performance"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    <span>Répartition du CA par BU</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                      <Pie
                        data={ceoData.topSites}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        innerRadius={40}
                        fill="#8884d8"
                        dataKey="revenue"
                        label={({ site, percent }) => `${site} (${(percent * 100).toFixed(1)}%)`}
                        labelLine={false}
                      >
                        {ceoData.topSites.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => [`${(value as number / 1000000).toFixed(1)}M€`, 'Chiffre d\'Affaires']}
                        contentStyle={{ 
                          backgroundColor: '#f9fafb', 
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Métriques détaillées par BU */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building2 className="h-5 w-5 text-purple-600" />
                  <span>Tableau de Bord BU - Métriques Détaillées</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {ceoData.topSites.map((site, index) => (
                    <Card key={site.site} className="border border-gray-200">
                      <CardHeader className="pb-3" style={{ backgroundColor: `${COLORS[index % COLORS.length]}15` }}>
                        <CardTitle className="flex items-center justify-between">
                          <span className="text-lg font-semibold">{site.site}</span>
                          <Badge 
                            variant={site.trend === 'improving' ? 'default' : 'secondary'}
                            style={{ backgroundColor: COLORS[index % COLORS.length], color: 'white' }}
                          >
                            {site.performance}%
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-600">CA Mensuel:</span>
                              <span className="font-semibold text-green-600">
                                {(site.revenue / 1000000).toFixed(1)}M€
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Marge:</span>
                              <span className="font-semibold text-blue-600">{site.margin}%</span>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Effectif:</span>
                              <span className="font-semibold text-purple-600">{site.headcount}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Satisfaction:</span>
                              <span className="font-semibold text-orange-600">{site.satisfaction}/5</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="pt-2 border-t border-gray-100">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-500">Tendance:</span>
                            <span className={`font-medium ${
                              site.trend === 'improving' ? 'text-green-600' : 
                              site.trend === 'up' ? 'text-blue-600' : 'text-gray-600'
                            }`}>
                              {site.trend === 'improving' ? '📈 En amélioration' : 
                               site.trend === 'up' ? '⬆️ En hausse' : '➡️ Stable'}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Mapping d'Activité */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5 text-green-600" />
                  <span>Mapping d'Activité Opérationnel</span>
                  <Badge variant="secondary">
                    {ceoData.activeMappings.totalJobcodes} jobcodes actifs
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <MappingOverview selectedBU={selectedBU} onBUSelect={setSelectedBU} />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Director View */}
        {selectedView === 'director' && directorData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Sélecteur BU */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium">BU sélectionnée:</span>
                  <div className="flex space-x-2">
                    {['ATLAS', 'MARINA', 'MEDINA', 'PALMIER'].map((bu) => (
                      <Badge
                        key={bu}
                        variant={selectedBU === bu ? 'default' : 'secondary'}
                        className="cursor-pointer"
                        onClick={() => setSelectedBU(bu)}
                      >
                        {bu}
                      </Badge>
                    ))}
                  </div>
                  <Badge variant="outline">
                    {directorData.realMapping.totalJobcodes} jobcodes
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* KPIs Directeur */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
                <CardContent className="p-6">
                  <div className="text-2xl font-bold">{directorData.profitPerFte.toLocaleString()}€</div>
                  <div className="text-sm opacity-90">Profit / FTE</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-cyan-500 to-cyan-600 text-white">
                <CardContent className="p-6">
                  <div className="text-2xl font-bold">{directorData.occupancy}%</div>
                  <div className="text-sm opacity-90">Occupancy</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-rose-500 to-rose-600 text-white">
                <CardContent className="p-6">
                  <div className="text-2xl font-bold">{directorData.absence}%</div>
                  <div className="text-sm opacity-90">Absentéisme</div>
                </CardContent>
              </Card>
            </div>

            {/* Graphique Performance des Opérations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5 text-indigo-600" />
                  <span>Performance des Opérations - BU {selectedBU}</span>
                  <Badge variant="secondary">
                    {directorData.realMapping.availableOperations.length} opérations
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart 
                      data={directorData.marginByActivity} 
                      margin={{ top: 20, right: 30, left: 20, bottom: 100 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis 
                        dataKey="activity" 
                        tick={{ fontSize: 11 }}
                        angle={-45}
                        textAnchor="end"
                        height={100}
                        interval={0}
                      />
                      <YAxis yAxisId="left" orientation="left" tick={{ fontSize: 11 }} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                      <Tooltip 
                        formatter={(value, name) => [
                          name === 'volume' ? `${(value as number).toLocaleString()}` : 
                          name === 'margin' ? `${value}€` : `${value}%`,
                          name === 'volume' ? 'Volume' : 
                          name === 'margin' ? 'Marge' : 'Performance'
                        ]}
                        labelStyle={{ color: '#374151', fontSize: '12px' }}
                        contentStyle={{ 
                          backgroundColor: '#f9fafb', 
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                          fontSize: '12px'
                        }}
                      />
                      <Bar 
                        yAxisId="left"
                        dataKey="target" 
                        fill="#10B981" 
                        name="Performance"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar 
                        yAxisId="right"
                        dataKey="volume" 
                        fill="#3B82F6" 
                        name="Volume"
                        radius={[4, 4, 0, 0]}
                        opacity={0.7}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Cartes détaillées des opérations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Briefcase className="h-5 w-5 text-blue-600" />
                  <span>Détail des Opérations - BU {selectedBU}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {directorData.marginByActivity.map((activity, index) => (
                    <Card key={activity.activity} className="border border-gray-200 hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3" style={{ backgroundColor: `${COLORS[index % COLORS.length]}10` }}>
                        <CardTitle className="flex items-center justify-between">
                          <div>
                            <div className="text-base font-semibold">{activity.activity}</div>
                            <div className="text-sm text-gray-600">{activity.secteur}</div>
                          </div>
                          <Badge 
                            variant="outline" 
                            style={{ borderColor: COLORS[index % COLORS.length], color: COLORS[index % COLORS.length] }}
                          >
                            {activity.type_facturation}
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Métriques principales */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-3 bg-blue-50 rounded-lg">
                            <div className="text-lg font-bold text-blue-600">
                              {activity.volume.toLocaleString()}
                            </div>
                            <div className="text-xs text-gray-600">Volume Mensuel</div>
                          </div>
                          <div className="text-center p-3 bg-green-50 rounded-lg">
                            <div className="text-lg font-bold text-green-600">{activity.margin}€</div>
                            <div className="text-xs text-gray-600">Marge</div>
                          </div>
                        </div>

                        {/* Effectifs */}
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <div className="text-sm font-medium text-gray-700 mb-2">Effectifs</div>
                          <div className="flex justify-between text-sm">
                            <span>Managers: <span className="font-semibold">{activity.headcount.managers}</span></span>
                            <span>Agents: <span className="font-semibold">{activity.headcount.agents}</span></span>
                            <span>Total: <span className="font-semibold">{activity.headcount.managers + activity.headcount.agents}</span></span>
                          </div>
                        </div>
                        
                        {/* Jobcodes */}
                        <div>
                          <div className="text-sm font-medium text-gray-700 mb-2">Jobcodes ({activity.jobcodes.length})</div>
                          <div className="flex flex-wrap gap-1">
                            {activity.jobcodes.map((jobcode) => (
                              <Badge key={jobcode} variant="secondary" className="text-xs">
                                {jobcode}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {/* SFR sous-activités avec style amélioré */}
                        {activity.subActivities && (
                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                              <Target className="h-4 w-4 mr-1 text-orange-500" />
                              Sous-activités SFR
                            </div>
                            <div className="space-y-2">
                              {activity.subActivities.map((subActivity) => (
                                <div key={subActivity.name} className="bg-orange-50 p-2 rounded border-l-4 border-orange-400">
                                  <SfrKpiCard subActivity={subActivity} />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}