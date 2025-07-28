import { Card, CardContent } from "@/components/ui/card";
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
    if (taux < 3) return { color: 'success' };
    if (taux < 6) return { color: 'warning' };
    return { color: 'danger' };
  };
  
  const getProductiviteStatus = (taux: number) => {
    if (taux > 90) return { color: 'success' };
    if (taux > 85) return { color: 'warning' };
    return { color: 'danger' };
  };
  
  const getDisponibiliteStatus = (taux: number) => {
    if (taux < 15) return { color: 'success' };
    if (taux <= 20) return { color: 'warning' };
    return { color: 'danger' };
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
      <CardContent className="flex flex-col justify-center items-center h-full">
        {/* Valeur principale avec texte descriptif */}
        <div className="text-center">
          <div className="text-4xl font-bold text-purple-600 mb-2">
            625
          </div>
          <div className="text-lg text-gray-600">
            collaborateurs
          </div>
        </div>
      </CardContent>
    </Card>
  );
}