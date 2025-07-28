import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Clock, Euro, AlertTriangle, TrendingUp } from "lucide-react";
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
    if (caParHeure >= seuilRentabilite * 1.1) return { color: 'success', icon: '🟢', text: 'Rentabilité excellente' };
    if (caParHeure >= seuilRentabilite) return { color: 'good', icon: '🔵', text: 'Rentabilité correcte' };
    if (caParHeure >= seuilRentabilite * 0.9) return { color: 'warning', icon: '🟡', text: 'Rentabilité sous-optimale' };
    return { color: 'danger', icon: '🔴', text: 'Rentabilité critique' };
  })();
  
  // Statut heures de crédit (% des heures travaillées)
  const ratioCredit = heuresTravaillees > 0 ? (heuresCredit / heuresTravaillees) * 100 : 0;
  const statusCredit = (() => {
    if (ratioCredit <= 5) return { color: 'success', icon: '🟢' };
    if (ratioCredit <= 10) return { color: 'warning', icon: '🟡' };
    return { color: 'danger', icon: '🔴' };
  })();
  
  // Analyse globale et recommandations
  const getGlobalAnalysis = () => {
    if (statusRentabilite.color === 'success' && statusCredit.color === 'success') {
      return 'Efficacité optimale maintenue';
    }
    if (statusRentabilite.color === 'success' && statusCredit.color === 'warning') {
      return 'Rentabilité excellente, attention à la dérive crédit';
    }
    if (statusRentabilite.color === 'good' && statusCredit.color === 'success') {
      return 'Rentabilité correcte, crédit bien maîtrisé';
    }
    if (statusRentabilite.color === 'good' && statusCredit.color === 'warning') {
      return 'Rentabilité correcte, attention à la dérive crédit';
    }
    if (statusRentabilite.color === 'warning' || statusRentabilite.color === 'danger') {
      return 'Optimisation de la rentabilité nécessaire';
    }
    return 'Analyse des indicateurs recommandée';
  };
  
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
          <div className="relative">
            <Progress 
              value={Math.min(ratioCredit, 15)} 
              className="h-3 bg-gray-200"
            />
            <div 
              className={clsx(
                "absolute top-0 left-0 h-3 rounded-full transition-all duration-500",
                {
                  "bg-green-500": statusCredit.color === 'success',
                  "bg-yellow-500": statusCredit.color === 'warning',
                  "bg-red-500": statusCredit.color === 'danger',
                }
              )}
              style={{ width: `${Math.min((ratioCredit / 15) * 100, 100)}%` }}
            />
          </div>
        </div>

        {/* Analyse et recommandations */}
        <div className="pt-2 border-t border-gray-200">
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-xs">{statusRentabilite.icon}</span>
            <span className="text-xs">{statusCredit.icon}</span>
            <span className="text-sm font-medium text-gray-700 truncate">
              {getGlobalAnalysis()}
            </span>
          </div>
        </div>

        {/* Seuils de référence */}
        <div className="mt-auto">
          <div className="text-xs text-gray-500 space-y-1">
            <div className="flex justify-between">
              <span>Seuil rentabilité:</span>
              <span className="font-medium">{formatEuros(seuilRentabilite)}€/h</span>
            </div>
            <div className="flex justify-between">
              <span>Objectif crédit:</span>
              <span className="font-medium">&lt; 5%</span>
            </div>
          </div>
          
          {data.period && (
            <div className="text-center mt-2">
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