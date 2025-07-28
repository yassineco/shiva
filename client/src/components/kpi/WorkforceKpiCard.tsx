import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import clsx from "clsx";

export interface WorkforceKpiData {
  tauxAbsence: number; // % d'absence
  tauxProductivite: number; // % de productivité
  tauxDisponibilite: number; // % de disponibilité
  period?: string;
}

interface WorkforceKpiCardProps {
  data: WorkforceKpiData;
  className?: string;
}

export function WorkforceKpiCard({ data, className }: WorkforceKpiCardProps) {
  const { tauxAbsence, tauxProductivite, tauxDisponibilite } = data;
  
  // Fonction pour déterminer le statut selon les seuils
  const getAbsenceStatus = (taux: number) => {
    if (taux < 3) return { color: 'success', bgColor: 'bg-green-100', textColor: 'text-green-700' };
    if (taux < 6) return { color: 'warning', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700' };
    return { color: 'danger', bgColor: 'bg-red-100', textColor: 'text-red-700' };
  };
  
  const getProductiviteStatus = (taux: number) => {
    if (taux > 90) return { color: 'success', bgColor: 'bg-green-100', textColor: 'text-green-700' };
    if (taux > 85) return { color: 'warning', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700' };
    return { color: 'danger', bgColor: 'bg-red-100', textColor: 'text-red-700' };
  };
  
  const getDisponibiliteStatus = (taux: number) => {
    if (taux < 15) return { color: 'success', bgColor: 'bg-green-100', textColor: 'text-green-700' };
    if (taux <= 20) return { color: 'warning', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700' };
    return { color: 'danger', bgColor: 'bg-red-100', textColor: 'text-red-700' };
  };
  
  const absenceStatus = getAbsenceStatus(tauxAbsence);
  const productiviteStatus = getProductiviteStatus(tauxProductivite);
  const disponibiliteStatus = getDisponibiliteStatus(tauxDisponibilite);
  
  // Déterminer la couleur globale de la carte
  const getGlobalStatus = () => {
    const dangerCount = [absenceStatus, productiviteStatus, disponibiliteStatus]
      .filter(status => status.color === 'danger').length;
    const warningCount = [absenceStatus, productiviteStatus, disponibiliteStatus]
      .filter(status => status.color === 'warning').length;
    
    if (dangerCount >= 2) return 'border-l-red-500 bg-gradient-to-br from-red-50 to-red-100';
    if (dangerCount >= 1 || warningCount >= 2) return 'border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100';
    return 'border-l-green-500 bg-gradient-to-br from-green-50 to-green-100';
  };

  return (
    <Card className={clsx(
      "rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300",
      "border-l-4 h-72",
      getGlobalStatus(),
      className
    )}>
      <CardContent className="space-y-3 flex flex-col h-full">
        {/* Taux d'Absence */}
        <div className={clsx("p-2 rounded-lg", absenceStatus.bgColor)}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium">Taux d'Absence</span>
            </div>
            <span className="text-xs font-bold">
              {tauxAbsence.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Taux de Productivité */}
        <div className={clsx("p-2 rounded-lg", productiviteStatus.bgColor)}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium">Productivité</span>
            </div>
            <span className="text-xs font-bold">
              {tauxProductivite.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Taux de Disponibilité */}
        <div className={clsx("p-2 rounded-lg", disponibiliteStatus.bgColor)}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium">Disponibilité</span>
            </div>
            <span className="text-xs font-bold">
              {tauxDisponibilite.toFixed(1)}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}