import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { TrendingUp, TrendingDown, Building, DollarSign, Users } from 'lucide-react';
import { motion } from 'framer-motion';

interface SiteKpiDetailProps {
  siteName: string;
  siteData: {
    completudeBudget: number;
    caRealise: number;
    budget: number;
    budgetRestant: number;
    budgetRestantPercent: number;
    ratioEncadrement: number;
    ratioEncadrementN1: number;
    ratioEncadrementChange: number;
    effectifManagers: number;
    effectifAgents: number;
    performance: number;
    trend: 'up' | 'down' | 'stable';
  };
  onClose?: () => void;
}

export function SiteKpiDetail({ siteName, siteData, onClose }: SiteKpiDetailProps) {
  const getPerformanceColor = (performance: number) => {
    if (performance >= 95) return 'bg-green-500';
    if (performance >= 85) return 'bg-blue-500';
    if (performance >= 75) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getTrendIcon = () => {
    switch (siteData.trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return null;
    }
  };

  const formatCurrency = (amount: number) => {
    return `${(amount / 1000000).toFixed(1)}M€`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full"
      >
        <Card className="border-0 shadow-none">
          <CardContent className="p-6 space-y-6">
            {/* Header avec nom du site et performance */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Building className="h-6 w-6 text-gray-600" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {siteName}
                </h2>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className={`${getPerformanceColor(siteData.performance)} text-white`}>
                  {siteData.performance.toFixed(1)}%
                </Badge>
                {getTrendIcon()}
              </div>
            </div>

            {/* Complétude Budget */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Complétude Budget</span>
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {siteData.completudeBudget.toFixed(1)}%
                </span>
              </div>
              
              {/* Barre de progression */}
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-blue-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(siteData.completudeBudget, 100)}%` }}
                />
              </div>
            </div>

            {/* CA Réalisé */}
            <div className="flex items-center justify-between py-3 border-t border-gray-100 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                <span className="text-sm text-gray-600 dark:text-gray-400">CA Réalisé</span>
              </div>
              <span className="text-xl font-bold text-green-600">
                {formatCurrency(siteData.caRealise)}
              </span>
            </div>

            {/* Budget restant */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Budget:</span>
                  <div className="text-lg font-medium text-gray-900 dark:text-white">
                    {formatCurrency(siteData.budget)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-blue-600">
                    {siteData.budgetRestantPercent.toFixed(1)}%
                  </div>
                  <div className="text-sm text-blue-600">restant</div>
                </div>
              </div>
            </div>

            {/* Ratio d'Encadrement */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-purple-600" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Ratio Encadrement</span>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {siteData.ratioEncadrement.toFixed(1)}%
                  </div>
                  <div className={`text-sm flex items-center space-x-1 ${
                    siteData.ratioEncadrementChange > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {siteData.ratioEncadrementChange > 0 ? '+' : ''}
                    {siteData.ratioEncadrementChange.toFixed(1)}%
                    {siteData.ratioEncadrementChange > 0 ? 
                      <TrendingUp className="h-3 w-3" /> : 
                      <TrendingDown className="h-3 w-3" />
                    }
                  </div>
                </div>
              </div>
              
              <div className="text-xs text-gray-500 dark:text-gray-400">
                vs {siteData.ratioEncadrementN1.toFixed(1)}% (N-1) • 
                {siteData.effectifManagers}M/{siteData.effectifAgents}A
              </div>
            </div>

            {/* Bouton fermer */}
            <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
              <button
                onClick={onClose}
                className="w-full py-2 px-4 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium transition-colors"
              >
                Fermer
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}