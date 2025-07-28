import { Card, CardContent } from "@/components/ui/card";
import clsx from "clsx";

export interface SupportEfficiencyData {
  heuresAssistance: number;
  heuresSupport: number;
  heuresImproductives: number;
  period?: string;
}

interface SupportEfficiencyCardProps {
  data: SupportEfficiencyData;
  className?: string;
}

export function SupportEfficiencyCard({ data, className }: SupportEfficiencyCardProps) {
  const { heuresAssistance, heuresSupport, heuresImproductives } = data;
  
  // Calcul des KPIs
  const totalHeures = heuresAssistance + heuresSupport + heuresImproductives;
  const tauxEfficacite = totalHeures > 0 ? ((heuresAssistance + heuresSupport) / totalHeures) * 100 : 0;
  const tauxImproductivite = totalHeures > 0 ? (heuresImproductives / totalHeures) * 100 : 0;
  
  // Détermination du statut selon le taux d'efficacité
  const getStatus = () => {
    if (tauxEfficacite >= 85) return { color: 'success' };
    if (tauxEfficacite >= 75) return { color: 'warning' };
    return { color: 'danger' };
  };
  
  const status = getStatus();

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
          <div className="text-4xl font-bold text-teal-600 mb-2">
            {tauxEfficacite.toFixed(1)}%
          </div>
          <div className="text-lg text-gray-600">
            efficacité
          </div>
        </div>
      </CardContent>
    </Card>
  );
}