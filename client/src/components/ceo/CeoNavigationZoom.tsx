import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Building, ArrowLeft, ChevronRight, Target, TrendingUp, Users } from 'lucide-react';
import { useAuthenticActivitiesBySite } from '../../hooks/useRealisticKpis';
import { useLocation } from 'wouter';

interface CeoNavigationZoomProps {
  onSiteSelect?: (siteId: number, siteName: string) => void;
  onActivitySelect?: (activityId: string, activityName: string) => void;
}

export function CeoNavigationZoom({ onSiteSelect, onActivitySelect }: CeoNavigationZoomProps) {
  const [, setLocation] = useLocation();
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(null);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  
  const sites = [
    { id: 1, name: 'Palmier', performance: 95.2, ca: 1382000, agents: 196, color: 'bg-blue-500' },
    { id: 2, name: 'Marina', performance: 102.3, ca: 1166000, agents: 187, color: 'bg-green-500' },
    { id: 3, name: 'Maarif', performance: 87.8, ca: 978000, agents: 145, color: 'bg-orange-500' },
    { id: 4, name: 'Atlas', performance: 91.5, ca: 1095000, agents: 172, color: 'bg-purple-500' }
  ];

  const { data: activities = [] } = useAuthenticActivitiesBySite(selectedSiteId || undefined);

  const handleSiteSelect = (siteId: string) => {
    const site = sites.find(s => s.id === parseInt(siteId));
    if (site) {
      setSelectedSiteId(site.id);
      setSelectedActivityId(null); // Reset activity selection
      onSiteSelect?.(site.id, site.name);
    }
  };

  const handleActivitySelect = (activityId: string) => {
    const activity = activities.find(a => a.id === activityId);
    if (activity) {
      setSelectedActivityId(activityId);
      onActivitySelect?.(activityId, activity.name);
    }
  };

  const handleDrillDownToSite = (siteId: number, siteName: string) => {
    setLocation(`/director/overview?siteId=${siteId}&siteName=${encodeURIComponent(siteName)}`);
  };

  const handleDrillDownToActivity = () => {
    if (selectedSiteId && selectedActivityId) {
      setLocation(`/activity/dashboard?siteId=${selectedSiteId}&activityId=${selectedActivityId}`);
    }
  };

  const selectedSite = sites.find(s => s.id === selectedSiteId);
  const selectedActivity = activities.find(a => a.id === selectedActivityId);

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <span className="font-medium text-blue-600">Vue Globale</span>
        {selectedSite && (
          <>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-green-600">{selectedSite.name}</span>
          </>
        )}
        {selectedActivity && (
          <>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-purple-600">{selectedActivity.name}</span>
          </>
        )}
      </div>

      {/* Niveau 1: Sélection Site */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building className="h-5 w-5" />
              <span>🏢 Sélection Site - Vue CEO</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Select value={selectedSiteId?.toString() || ""} onValueChange={handleSiteSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un site pour drill-down..." />
                </SelectTrigger>
                <SelectContent>
                  {sites.map((site) => (
                    <SelectItem key={site.id} value={site.id.toString()}>
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${site.color}`}></div>
                        <span className="font-medium">{site.name}</span>
                        <span className="text-xs text-gray-500">
                          • {site.performance}% • {site.agents} agents
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Sites Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {sites.map((site) => (
                  <motion.div
                    key={site.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSiteSelect(site.id.toString())}
                    className={`cursor-pointer transition-all duration-300 ${
                      selectedSiteId === site.id ? 'ring-2 ring-blue-500' : ''
                    }`}
                  >
                    <Card className={`${site.color} text-white hover:shadow-lg`}>
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <h3 className="font-bold text-lg">{site.name}</h3>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span>Performance:</span>
                              <span className="font-bold">{site.performance}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span>CA:</span>
                              <span className="font-bold">{(site.ca / 1000).toFixed(0)}K€</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Agents:</span>
                              <span className="font-bold">{site.agents}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {selectedSite && (
                <div className="flex justify-end">
                  <Button 
                    onClick={() => handleDrillDownToSite(selectedSite.id, selectedSite.name)}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Voir Détails Site {selectedSite.name} <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Niveau 2: Sélection Activité (si site sélectionné) */}
      {selectedSite && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>🎯 Activités Site {selectedSite.name}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Select value={selectedActivityId || ""} onValueChange={handleActivitySelect}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une activité pour zoom..." />
                  </SelectTrigger>
                  <SelectContent>
                    {activities.map((activity) => (
                      <SelectItem key={activity.id} value={activity.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{activity.name}</span>
                          <span className="text-xs text-gray-500">
                            {activity.sector} • {activity.jobcode}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {activities.length > 0 && (
                  <div className="text-sm text-gray-600">
                    <strong>{activities.length}</strong> activités BPO disponibles sur {selectedSite.name}
                  </div>
                )}

                {/* Activités Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-60 overflow-y-auto">
                  {activities.map((activity) => (
                    <motion.div
                      key={activity.id}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => handleActivitySelect(activity.id)}
                      className={`cursor-pointer transition-all duration-300 ${
                        selectedActivityId === activity.id ? 'ring-2 ring-purple-500' : ''
                      }`}
                    >
                      <Card className="hover:shadow-md">
                        <CardContent className="p-3">
                          <div className="space-y-1">
                            <h4 className="font-semibold text-sm text-blue-800">{activity.name}</h4>
                            <div className="text-xs text-gray-600">
                              <div>Code: {activity.jobcode}</div>
                              <div>Secteur: {activity.sector}</div>
                              <div className="flex justify-between mt-1">
                                <span>Marge: {activity.margin}%</span>
                                <span>{activity.headcount?.agents || 0} agents</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {selectedActivity && (
                  <div className="flex justify-end">
                    <Button 
                      onClick={handleDrillDownToActivity}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      Zoom Activité {selectedActivity.name} <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Actions Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setLocation('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour Dashboard
        </Button>
        
        {selectedSite && (
          <Button 
            onClick={() => handleDrillDownToSite(selectedSite.id, selectedSite.name)}
            className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white"
          >
            Vue Directeur {selectedSite.name}
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}