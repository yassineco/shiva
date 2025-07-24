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
                    <div>
                      <div className="text-3xl font-bold">{ceoData.totalHeadcount}</div>
                      <div className="text-sm opacity-90">Effectif Total</div>
                    </div>
                    <Users className="h-8 w-8 opacity-80" />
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

            {/* Performance par BU */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building2 className="h-5 w-5 text-blue-600" />
                  <span>Performance par Business Unit (Données Réelles)</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={ceoData.topSites}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="site" />
                        <YAxis />
                        <Tooltip formatter={(value, name) => [
                          name === 'revenue' ? `${(value as number / 1000000).toFixed(1)}M€` : `${value}%`,
                          name === 'revenue' ? 'CA' : 'Performance'
                        ]} />
                        <Bar dataKey="performance" fill="#3B82F6" name="Performance %" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={ceoData.topSites}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="revenue"
                          label={({ site, value }) => `${site}: ${(value / 1000000).toFixed(1)}M€`}
                        >
                          {ceoData.topSites.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${(value as number / 1000000).toFixed(1)}M€`, 'CA']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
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

            {/* Opérations de la BU */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Briefcase className="h-5 w-5 text-blue-600" />
                  <span>Opérations - BU {selectedBU}</span>
                  <Badge variant="secondary">
                    {directorData.realMapping.availableOperations.length} opérations
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {directorData.marginByActivity.map((activity, index) => (
                    <Card key={activity.activity} className="border border-gray-200">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium flex items-center justify-between">
                          <span>{activity.activity}</span>
                          <Badge variant="outline" className="text-xs">
                            {activity.secteur}
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-gray-600">Volume:</span>
                            <div className="font-medium">{activity.volume.toLocaleString()}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Marge:</span>
                            <div className="font-medium">{activity.margin}€</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Effectif:</span>
                            <div className="font-medium">
                              {activity.headcount.managers}M + {activity.headcount.agents}A
                            </div>
                          </div>
                          <div>
                            <span className="text-gray-600">Facturation:</span>
                            <div className="font-medium text-xs">{activity.type_facturation}</div>
                          </div>
                        </div>
                        
                        <div className="text-xs">
                          <span className="text-gray-600">Jobcodes:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {activity.jobcodes.map((jobcode) => (
                              <Badge key={jobcode} variant="secondary" className="text-xs px-1 py-0">
                                {jobcode}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {/* SFR sous-activités */}
                        {activity.subActivities && (
                          <div className="mt-3 pt-3 border-t">
                            <div className="text-xs font-medium text-gray-700 mb-2">Sous-activités SFR:</div>
                            {activity.subActivities.map((subActivity) => (
                              <SfrKpiCard key={subActivity.name} subActivity={subActivity} />
                            ))}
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