import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { MapPin, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

interface MarocData {
  completudeBudget: number;
  caRealise: number;
  budget: number;
  ratioEncadrement: number;
  ratioEncadrementN1: number;
  effectifManagers: number;
  effectifAgents: number;
  trend: 'up' | 'down' | 'stable';
}

interface MarocPerformanceCardProps {
  data: MarocData;
}

export function MarocPerformanceCard({ data }: MarocPerformanceCardProps) {
  const getCompletionColor = (completion: number) => {
    if (completion >= 100) return 'bg-green-500';
    if (completion >= 90) return 'bg-blue-500';
    if (completion >= 80) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getTrendColor = (trend: string, change: number) => {
    if (trend === 'up' && change > 0) return 'text-green-600';
    if (trend === 'down' && change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const ratioChange = data.ratioEncadrement - data.ratioEncadrementN1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="border border-gray-200 hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-50 to-indigo-50">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MapPin className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-800">Maroc</h2>
              <Badge 
                variant="outline" 
                className={`${getCompletionColor(data.completudeBudget)} text-white border-none`}
              >
                {Math.round(data.completudeBudget)}%
              </Badge>
            </div>
            <TrendingUp className="h-5 w-5 text-green-600" />
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Complétude Budget */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Complétude Budget</span>
              <span className="text-2xl font-bold text-gray-800">{data.completudeBudget}%</span>
            </div>
            <Progress 
              value={data.completudeBudget} 
              className="h-3"
              indicatorClassName={getCompletionColor(data.completudeBudget)}
            />
          </div>

          {/* CA Réalisé */}
          <div className="flex justify-between items-center py-2">
            <span className="text-sm font-medium text-gray-600">CA Réalisé</span>
            <span className="text-2xl font-bold text-green-600">
              {(data.caRealise / 1000000).toFixed(1)}M€
            </span>
          </div>

          {/* Budget et Restant */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Budget: {(data.budget / 1000000).toFixed(1)}M€</span>
              <span className="text-blue-600 font-medium">
                {(100 - data.completudeBudget).toFixed(1)}% restant
              </span>
            </div>
          </div>

          {/* Ratio d'Encadrement */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-600 mb-1">Ratio Encadrement</div>
                <div className="text-xs text-gray-500">
                  vs {data.ratioEncadrementN1}% (N-1) • {data.effectifManagers}M/{data.effectifAgents}A
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl font-bold text-gray-800">{data.ratioEncadrement}%</span>
                  <span className={`text-sm font-medium ${getTrendColor(data.trend, ratioChange)}`}>
                    {ratioChange > 0 ? '+' : ''}{ratioChange.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}