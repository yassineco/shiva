import { Card, CardContent } from "@/components/ui/card";
import clsx from "clsx";

export interface ContribMarginData {
  budgeted: number; // % marge budgetée
  realized: number; // % marge réalisée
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
  const isNeutral = Math.abs(gap) < 0.1;
  
  // Détermination du statut selon l'écart
  const getStatus = () => {
    if (gap >= 2) return { color: 'success', text: 'Excellent dépassement' };
    if (gap >= 0) return { color: 'good', text: 'En ligne avec budget' };
    if (gap >= -2) return { color: 'warning', text: 'Écart acceptable' };
    return { color: 'danger', text: 'Écart significatif' };
  };
  
  const status = getStatus();

  return (
    <Card className={clsx(
      "rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300",
      "border-l-4 h-72",
      {
        "border-l-green-500 bg-gradient-to-br from-green-50 to-green-100": status.color === 'success' || status.color === 'good',
        "border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100": status.color === 'warning',
        "border-l-red-500 bg-gradient-to-br from-red-50 to-red-100": status.color === 'danger',
      },
      className
    )}>
      <CardContent className="flex flex-col justify-center items-center h-full">
        {/* Valeur principale uniquement */}
        <div className="text-center">
          <div className="text-4xl font-bold text-gray-800 mb-2">
            {realized.toFixed(1)}%
          </div>
          <div className={clsx(
            "text-xl font-medium",
            {
              "text-green-600": isPositive,
              "text-red-600": !isPositive && !isNeutral,
              "text-gray-600": isNeutral,
            }
          )}>
            {isPositive ? '+' : ''}{gap.toFixed(1)}%
          </div>
        </div>
      </CardContent>
    </Card>
  );
}