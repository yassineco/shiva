import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Minus, Target } from "lucide-react";
import clsx from "clsx";

export interface FinanceKpiData {
  title: string;
  budget: number;
  chiffreAffaires: number;
  currency: 'EUR' | 'MAD';
  period?: string;
}

interface FinanceKpiCardProps {
  data: FinanceKpiData;
  className?: string;
}

export function FinanceKpiCard({ data, className }: FinanceKpiCardProps) {
  const { title, budget, chiffreAffaires, currency } = data;
  
  // Calcul du ratio CA/Budget
  const ratio = budget > 0 ? (chiffreAffaires / budget) * 100 : 0;
  
  // Détermination du statut selon le ratio
  const getStatus = () => {
    if (ratio >= 100) return { color: 'success', icon: '🟢', text: 'En ligne avec prévision' };
    if (ratio >= 85) return { color: 'warning', icon: '🟠', text: 'Performance satisfaisante' };
    return { color: 'danger', icon: '🔴', text: 'Sous performance' };
  };
  
  const status = getStatus();
  
  // Formatage des montants
  const formatAmount = (amount: number) => {
    const symbol = currency === 'EUR' ? '€' : 'MAD';
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M${symbol}`;
    }
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(0)}K${symbol}`;
    }
    return `${amount.toFixed(0)}${symbol}`;
  };
  
  // Couleurs de la barre de progression
  const getProgressColor = () => {
    if (ratio >= 100) return 'bg-green-500';
    if (ratio >= 85) return 'bg-yellow-500';
    return 'bg-red-500';
  };
  
  // Calcul du montant restant
  const remaining = budget - chiffreAffaires;
  const remainingPercentage = budget > 0 ? (remaining / budget) * 100 : 0;

  return (
    <Card className={clsx(
      "rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300",
      "border-l-4 h-72", // Hauteur réduite
      {
        "border-l-green-500 bg-gradient-to-br from-green-50 to-green-100": status.color === 'success',
        "border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100": status.color === 'warning',
        "border-l-red-500 bg-gradient-to-br from-red-50 to-red-100": status.color === 'danger',
      },
      className
    )}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm font-semibold">
          <div className="flex items-center space-x-1">
            <Target className="h-4 w-4 text-blue-600" />
            <span className="truncate">Réalisation Budget</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-xs">{status.icon}</span>
            <span className={clsx(
              "text-lg font-bold",
              {
                "text-green-700": status.color === 'success',
                "text-yellow-700": status.color === 'warning',
                "text-red-700": status.color === 'danger',
              }
            )}>
              {ratio.toFixed(1)}%
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3 flex flex-col h-full">
        {/* Barre de progression principale */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Complétude Budget</span>
            <span className={clsx(
              "font-bold",
              {
                "text-green-600": status.color === 'success',
                "text-yellow-600": status.color === 'warning',
                "text-red-600": status.color === 'danger',
              }
            )}>
              {ratio.toFixed(1)}%
            </span>
          </div>
          <div className="relative">
            <Progress 
              value={Math.min(ratio, 100)} 
              className="h-3 bg-gray-200"
            />
            <div 
              className={clsx(
                "absolute top-0 left-0 h-3 rounded-full transition-all duration-500",
                getProgressColor()
              )}
              style={{ width: `${Math.min(ratio, 100)}%` }}
            />
          </div>
        </div>

        {/* Détails financiers */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-gray-600">CA Réalisé</p>
            <p className="text-xl font-bold text-green-600">
              {formatAmount(chiffreAffaires)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-gray-600">Budget</p>
            <p className="text-lg font-semibold text-gray-800">
              {formatAmount(budget)}
            </p>
          </div>
        </div>

        {/* Informations supplémentaires */}
        <div className="pt-2 border-t border-gray-200">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">
              {remaining > 0 ? 'Restant:' : 'Dépassement:'}
            </span>
            <span className={clsx(
              "font-medium",
              {
                "text-blue-600": remaining > 0,
                "text-green-600": remaining <= 0,
              }
            )}>
              {formatAmount(Math.abs(remaining))} ({remainingPercentage.toFixed(1)}%)
            </span>
          </div>
        </div>

        {/* Indicateur de tendance et statut */}
        <div className="flex-grow flex flex-col justify-end">
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2">
              {ratio >= 100 ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : ratio >= 85 ? (
                <Minus className="h-4 w-4 text-yellow-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
              <span className={clsx(
                "text-sm font-medium",
                {
                  "text-green-600": status.color === 'success',
                  "text-yellow-600": status.color === 'warning',
                  "text-red-600": status.color === 'danger',
                }
              )}>
                {status.text}
              </span>
            </div>
            
            {data.period && (
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                {data.period}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}