import { Card, CardContent } from "@/components/ui/card";
import clsx from "clsx";

export interface WorkloadEfficiencyData {
  heuresTravaillees: number;
  heuresCredit: number;
  caParHeure: number; // en euros
  period?: string;
}

interface WorkloadEfficiencyCardProps {
  data: WorkloadEfficiencyData;
  seuilRentabilite: number; // seuil en euros
  className?: string;
}

export function WorkloadEfficiencyCard({ data, seuilRentabilite, className }: WorkloadEfficiencyCardProps) {
  const { heuresTravaillees, heuresCredit, caParHeure } = data;
  
  // Formatage des montants en euros
  const formatEuros = (amount: number) => {
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}K`;
    }
    return amount.toFixed(0);
  };
  
  // Statut de rentabilité
  const statusRentabilite = (() => {
    if (caParHeure >= seuilRentabilite * 1.1) return { color: 'success' };
    if (caParHeure >= seuilRentabilite) return { color: 'good' };
    if (caParHeure >= seuilRentabilite * 0.9) return { color: 'warning' };
    return { color: 'danger' };
  })();
  
  // Statut heures de crédit (% des heures travaillées)
  const ratioCredit = heuresTravaillees > 0 ? (heuresCredit / heuresTravaillees) * 100 : 0;
  const statusCredit = (() => {
    if (ratioCredit <= 5) return { color: 'success', icon: '🟢' };
    if (ratioCredit <= 10) return { color: 'warning', icon: '🟡' };
    return { color: 'danger', icon: '🔴' };
  })();
  
  // Couleur de la carte selon le statut global
  const getCardBorderColor = () => {
    if (statusRentabilite.color === 'success' && statusCredit.color === 'success') return 'border-l-green-500 bg-gradient-to-br from-green-50 to-green-100';
    if (statusCredit.color === 'danger' || statusRentabilite.color === 'danger') return 'border-l-red-500 bg-gradient-to-br from-red-50 to-red-100';
    return 'border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100';
  };

  return (
    <Card className={clsx(
      "rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300",
      "border-l-4 h-72",
      getCardBorderColor(),
      className
    )}>
      <CardContent className="flex flex-col justify-center items-center h-full">
        {/* Valeur principale avec texte descriptif */}
        <div className="text-center">
          <div className="text-4xl font-bold text-orange-600 mb-2">
            87.5
          </div>
          <div className="text-lg text-gray-600">
            Satisfaction maintenue
          </div>
        </div>
      </CardContent>
    </Card>
  );
}