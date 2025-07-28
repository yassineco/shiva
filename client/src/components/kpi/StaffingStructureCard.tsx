import { Card, CardContent } from "@/components/ui/card";
import clsx from "clsx";

export interface StaffingStructureData {
  etpAgent: number;
  etpEncadrement: number;
  ratioEncadrementN1: number;
  period?: string;
}

interface StaffingStructureCardProps {
  data: StaffingStructureData;
  className?: string;
}

export function StaffingStructureCard({ data, className }: StaffingStructureCardProps) {
  const { etpAgent, etpEncadrement, ratioEncadrementN1 } = data;
  
  // Calcul des indicateurs
  const totalEtp = etpAgent + etpEncadrement;
  const ratioEncadrement = totalEtp > 0 ? (etpEncadrement / totalEtp) * 100 : 0;
  
  // Statut selon le ratio d'encadrement (idéal : 10-15%)
  const getStatus = () => {
    if (ratioEncadrement >= 10 && ratioEncadrement <= 15) return { color: 'success' };
    if (ratioEncadrement >= 8 && ratioEncadrement <= 18) return { color: 'warning' };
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
        {/* Valeur principale avec texte descriptif */}
        <div className="text-center">
          <div className="text-4xl font-bold text-indigo-600 mb-2">
            80M/545A
          </div>
          <div className="text-lg text-gray-600">
            {totalEtp} collaborateurs
          </div>
        </div>
      </CardContent>
    </Card>
  );
}