import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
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
  const { budget, chiffreAffaires, currency } = data;
  
  // Calcul du ratio CA/Budget
  const ratio = budget > 0 ? (chiffreAffaires / budget) * 100 : 0;
  
  // Détermination du statut selon le ratio
  const getStatus = () => {
    if (ratio >= 100) return { color: 'success' };
    if (ratio >= 85) return { color: 'warning' };
    return { color: 'danger' };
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

  return (
    <Card className={clsx(
      "rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300",
      "border-l-4 h-72",
      {
        "border-l-green-500 bg-gradient-to-br from-green-50 to-green-100": status.color === 'success',
        "border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100": status.color === 'warning',
        "border-l-red-500 bg-gradient-to-br from-red-50 to-red-100": status.color === 'danger',
      },
      className
    )}>
      <CardContent className="flex flex-col justify-center items-center h-full">
        {/* Valeur principale uniquement */}
        <div className="text-center">
          <div className="text-4xl font-bold text-gray-800 mb-2">
            {formatAmount(chiffreAffaires)}
          </div>
          <div className={clsx(
            "text-xl font-medium",
            {
              "text-green-600": status.color === 'success',
              "text-yellow-600": status.color === 'warning', 
              "text-red-600": status.color === 'danger',
            }
          )}>
            {ratio >= 100 ? '+' : ''}{(ratio - 100).toFixed(1)}%
          </div>
        </div>
        
        {/* Barre de progression simple */}
        <div className="w-full mt-6">
          <div className="relative">
            <Progress 
              value={Math.min(ratio, 100)} 
              className="h-2 bg-gray-200"
            />
            <div 
              className={clsx(
                "absolute top-0 left-0 h-2 rounded-full transition-all duration-500",
                getProgressColor()
              )}
              style={{ width: `${Math.min(ratio, 100)}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}