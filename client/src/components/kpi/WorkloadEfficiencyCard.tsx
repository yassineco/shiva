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
      <CardContent className="space-y-3 flex flex-col h-full">
        {/* Indicateurs principaux */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-gray-600">Heures Travaillées</p>
            <p className="text-xl font-bold text-gray-800">
              {heuresTravaillees.toLocaleString()} h
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-gray-600">CA / Heure</p>
            <p className={clsx(
              "text-lg font-bold",
              {
                "text-green-600": statusRentabilite.color === 'success',
                "text-blue-600": statusRentabilite.color === 'good',
                "text-yellow-600": statusRentabilite.color === 'warning',
                "text-red-600": statusRentabilite.color === 'danger',
              }
            )}>
              {formatEuros(caParHeure)}/h
            </p>
          </div>
        </div>

        {/* Heures de crédit avec barre de progression */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Heures de Crédit</span>
            <span className={clsx(
              "font-bold",
              {
                "text-green-600": statusCredit.color === 'success',
                "text-yellow-600": statusCredit.color === 'warning',
                "text-red-600": statusCredit.color === 'danger',
              }
            )}>
              {heuresCredit}h ({ratioCredit.toFixed(1)}%)
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}