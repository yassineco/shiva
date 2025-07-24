import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Users, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { motion } from 'framer-motion';
import { SiteKpiDetail } from '../site/SiteKpiDetail';
import { useState } from 'react';

interface SiteData {
  name: string;
  completudeBudget: number;
  caRealise: number;
  budget: number;
  ratioEncadrement: number;
  ratioEncadrementN1: number;
  effectifManagers: number;
  effectifAgents: number;
  performance: number;
  trend: 'up' | 'down' | 'stable';
}

interface SitePerformanceCardProps {
  sites: SiteData[];
  onSiteClick?: (siteName: string) => void;
}

export function SitePerformanceCard({ sites, onSiteClick }: SitePerformanceCardProps) {
  const [selectedSite, setSelectedSite] = useState<SiteData | null>(null);
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getCompletionColor = (completion: number) => {
    if (completion >= 100) return 'bg-green-500';
    if (completion >= 90) return 'bg-blue-500';
    if (completion >= 80) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Users className="h-5 w-5 text-blue-600 flex-shrink-0" />
          <span>Performance par Site</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
          {sites.map((site, index) => (
            <motion.div
              key={site.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="w-full"
            >
              <Card 
                className="border border-gray-200 hover:shadow-md transition-all duration-200 h-full cursor-pointer hover:scale-105 hover:border-blue-300"
                onClick={() => {
                  setSelectedSite(site);
                  onSiteClick && onSiteClick(site.name);
                }}
              >
                <CardHeader className="pb-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-semibold text-gray-800">{site.name}</h3>
                      <Badge 
                        variant="outline" 
                        className={`${getCompletionColor(site.completudeBudget)} text-white border-none flex-shrink-0`}
                      >
                        {site.performance}%
                      </Badge>
                    </div>
                    {getTrendIcon(site.trend)}
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4 flex-1">
                  {/* Complétude Budget */}
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                      <span className="text-sm font-medium text-gray-600">Complétude Budget</span>
                      <span className="text-lg font-bold text-gray-800">{site.completudeBudget}%</span>
                    </div>
                    <Progress 
                      value={site.completudeBudget} 
                      className="h-2 w-full"
                      indicatorClassName={getCompletionColor(site.completudeBudget)}
                    />
                  </div>

                  {/* CA Réalisé */}
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                    <span className="text-sm font-medium text-gray-600">CA Réalisé</span>
                    <span className="text-lg font-bold text-green-600">
                      {(site.caRealise / 1000000).toFixed(1)}M€
                    </span>
                  </div>

                  {/* Budget et Restant */}
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1 text-sm">
                      <span className="text-gray-600">Budget: {(site.budget / 1000000).toFixed(1)}M€</span>
                      <span className="text-blue-600 font-medium">
                        {(100 - site.completudeBudget).toFixed(1)}% restant
                      </span>
                    </div>
                  </div>

                  {/* Ratio d'Encadrement */}
                  <div className="border-t pt-3">
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-600">Ratio Encadrement</div>
                          <div className="text-xs text-gray-500 break-words">
                            vs {site.ratioEncadrementN1}% (N-1) • {site.effectifManagers}M/{site.effectifAgents}A
                          </div>
                        </div>
                        <div className="text-left sm:text-right flex-shrink-0">
                          <div className="flex items-center space-x-1">
                            <span className="text-lg font-bold text-gray-800">{site.ratioEncadrement}%</span>
                            <span className={`text-sm font-medium ${getTrendColor(site.trend)}`}>
                              {site.trend === 'up' ? '+' : site.trend === 'down' ? '-' : '±'}
                              {Math.abs(site.ratioEncadrement - site.ratioEncadrementN1).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </CardContent>
      
      {/* Modal de détail des KPIs du site */}
      {selectedSite && (
        <SiteKpiDetail
          siteName={selectedSite.name}
          siteData={{
            completudeBudget: selectedSite.completudeBudget,
            caRealise: selectedSite.caRealise,
            budget: selectedSite.budget,
            budgetRestant: selectedSite.budget - selectedSite.caRealise,
            budgetRestantPercent: ((selectedSite.budget - selectedSite.caRealise) / selectedSite.budget) * 100,
            ratioEncadrement: selectedSite.ratioEncadrement,
            ratioEncadrementN1: selectedSite.ratioEncadrementN1,
            ratioEncadrementChange: selectedSite.ratioEncadrement - selectedSite.ratioEncadrementN1,
            effectifManagers: selectedSite.effectifManagers,
            effectifAgents: selectedSite.effectifAgents,
            performance: selectedSite.performance,
            trend: selectedSite.trend
          }}
          onClose={() => setSelectedSite(null)}
        />
      )}
    </Card>
  );
}