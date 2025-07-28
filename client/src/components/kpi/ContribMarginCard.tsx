import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, Target } from "lucide-react";
import clsx from "clsx";

export interface ContribMarginData {
  budgeted: number; // % CM Budgeté
  realized: number; // % CM Réalisé
  period?: string;
}

interface ContribMarginCardProps {
  data: ContribMarginData;
  className?: string;
}

export function ContribMarginCard({ data, className }: ContribMarginCardProps) {
  const { budgeted, realized } = data;
  
  // Calcul de l'écart
  const gap = realized - budgeted;
  const isPositive = gap > 0;
  const isNeutral = Math.abs(gap) < 0.5; // Écart négligeable
  
  // Détermination du statut
  const getStatus = () => {
    if (gap > 2) return { color: 'success', icon: '🟢', text: 'Marge supérieure à la cible' };
    if (gap > 0) return { color: 'good', icon: '🟢', text: 'Marge légèrement supérieure' };
    if (gap > -1) return { color: 'warning', icon: '🟡', text: 'Marge proche de la cible' };
    return { color: 'danger', icon: '🔴', text: 'Marge dégradée' };
  };
  
  const status = getStatus();
  
  // Données pour le graphique en barres
  const chartData = [
    {
      name: 'Budgeté',
      value: budgeted,
      fill: '#9CA3AF', // Gris
    },
    {
      name: 'Réalisé',
      value: realized,
      fill: isPositive ? '#10B981' : '#EF4444', // Vert ou Rouge
    }
  ];

  return (
    <Card className={clsx(
      "rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300",
      "border-l-4 h-72", // Hauteur réduite
      {
        "border-l-green-500 bg-gradient-to-br from-green-50 to-green-100": status.color === 'success' || status.color === 'good',
        "border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100": status.color === 'warning',
        "border-l-red-500 bg-gradient-to-br from-red-50 to-red-100": status.color === 'danger',
      },
      className
    )}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm font-semibold">
          <div className="flex items-center space-x-1">
            <Target className="h-4 w-4 text-purple-600" />
            <span className="truncate">% Marge Contributive</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-xs">{status.icon}</span>
            <span className={clsx(
              "text-lg font-bold",
              {
                "text-green-700": status.color === 'success' || status.color === 'good',
                "text-yellow-700": status.color === 'warning',
                "text-red-700": status.color === 'danger',
              }
            )}>
              {realized.toFixed(1)}%
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3 flex flex-col h-full">
        {/* Valeurs principales */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-gray-600">CM Budgeté</p>
            <p className="text-lg font-medium text-gray-500">
              {budgeted.toFixed(1)}%
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-gray-600">CM Réalisé</p>
            <p className="text-xl font-bold text-gray-800">
              {realized.toFixed(1)}%
            </p>
          </div>
        </div>

        {/* Graphique en barres */}
        <div className="h-20">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false}
                tick={{ fontSize: 12 }}
              />
              <YAxis hide />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Écart et statut */}
        <div className="pt-2 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Écart vs Budget:</span>
            <div className="flex items-center space-x-2">
              {isPositive ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
              <span className={clsx(
                "font-bold text-sm",
                {
                  "text-green-600": isPositive,
                  "text-red-600": !isPositive && !isNeutral,
                  "text-gray-600": isNeutral,
                }
              )}>
                {isPositive ? '+' : ''}{gap.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Interprétation */}
        <div className="mt-auto pt-2">
          <p className={clsx(
            "text-xs font-medium text-center truncate mb-2",
            {
              "text-green-600": status.color === 'success' || status.color === 'good',
              "text-yellow-600": status.color === 'warning',
              "text-red-600": status.color === 'danger',
            }
          )}>
            {status.text}
          </p>
          
          {data.period && (
            <div className="text-center">
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                {data.period}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}