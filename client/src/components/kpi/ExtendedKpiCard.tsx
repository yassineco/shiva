// Composant pour afficher un KPI étendu individuel
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { motion } from 'framer-motion';

export interface ExtendedKpiData {
  name: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: number;
  target?: number;
  status?: 'good' | 'warning' | 'critical';
  explanation?: string;
  category: 'finance' | 'rh' | 'production' | 'qualite';
}

interface ExtendedKpiCardProps {
  kpi: ExtendedKpiData;
  className?: string;
}

export function ExtendedKpiCard({ kpi, className = '' }: ExtendedKpiCardProps) {
  const formatValue = (value: string | number, unit?: string) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    if (isNaN(numValue)) return value;
    
    // Formatage selon l'unité
    if (unit === '€') {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(numValue);
    }
    
    if (unit === '%') {
      return `${numValue.toFixed(1)}%`;
    }
    
    if (unit === 'h') {
      return `${numValue.toFixed(0)}h`;
    }
    
    if (unit === '€/h') {
      return `${numValue.toFixed(2)}€/h`;
    }
    
    if (unit === 'min') {
      return `${numValue.toFixed(1)} min`;
    }
    
    if (unit === 'ETP') {
      return `${numValue.toFixed(1)} ETP`;
    }
    
    // Format numérique par défaut
    if (numValue >= 1000000) {
      return `${(numValue / 1000000).toFixed(1)}M${unit || ''}`;
    }
    
    if (numValue >= 1000) {
      return `${(numValue / 1000).toFixed(1)}K${unit || ''}`;
    }
    
    return `${numValue.toFixed(1)}${unit || ''}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'finance': return 'text-blue-600 bg-blue-50';
      case 'rh': return 'text-purple-600 bg-purple-50';
      case 'production': return 'text-green-600 bg-green-50';
      case 'qualite': return 'text-orange-600 bg-orange-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrendIcon = (trend?: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Minus className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={className}
    >
      <Card className={`hover:shadow-md transition-all duration-300 ${
        kpi.status ? getStatusColor(kpi.status) : ''
      }`}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-700">
              {kpi.name}
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className={getCategoryColor(kpi.category)}>
                {kpi.category.toUpperCase()}
              </Badge>
              {kpi.trend && getTrendIcon(kpi.trend)}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="space-y-2">
            {/* Valeur principale */}
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-bold text-gray-900">
                {formatValue(kpi.value, kpi.unit)}
              </span>
              {kpi.trendValue && (
                <span className={`text-sm font-medium ${
                  kpi.trend === 'up' ? 'text-green-600' : 
                  kpi.trend === 'down' ? 'text-red-600' : 'text-gray-500'
                }`}>
                  {kpi.trendValue > 0 ? '+' : ''}{kpi.trendValue.toFixed(1)}
                </span>
              )}
            </div>

            {/* Objectif si défini */}
            {kpi.target && (
              <div className="text-xs text-gray-500">
                Objectif: {formatValue(kpi.target, kpi.unit)}
              </div>
            )}

            {/* Explication */}
            {kpi.explanation && (
              <div className="text-xs text-gray-600 mt-2 p-2 bg-gray-50 rounded">
                {kpi.explanation}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}