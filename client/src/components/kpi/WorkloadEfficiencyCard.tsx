import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Clock, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import clsx from "clsx";

export interface WorkloadEfficiencyData {
  heuresTravaillees: number; // Heures travaillées totales
  heuresCredit: number; // Heures de crédit
  caParHeure: number; // CA par heure en euros
  period?: string;
}

interface WorkloadEfficiencyCardProps {
  data: WorkloadEfficiencyData;
  seuilRentabilite?: number; // Seuil de rentabilité en €/h (défaut: 1200)
  className?: string;
}

export function WorkloadEfficiencyCard({ 
  data, 
  seuilRentabilite = 1200,
  className 
}: WorkloadEfficiencyCardProps) {
  const { heuresTravaillees, heuresCredit, caParHeure } = data;
  
  // Calculs
  const pourcentageCredit = heuresTravaillees > 0 ? (heuresCredit / heuresTravaillees) * 100 : 0;
  
  // Statut selon les seuils
  const getStatusCredit = () => {
    if (pourcentageCredit < 10) return { color: 'success', icon: '🟢', text: 'Crédit maîtrisé' };
    if (pourcentageCredit <= 20) return { color: 'warning', icon: '🟡', text: 'Crédit modéré' };
    return { color: 'danger', icon: '🔴', text: 'Dérive crédit' };
  };
  
  const getStatusRentabilite = () => {
    if (caParHeure >= seuilRentabilite * 1.1) return { color: 'success', text: 'Excellent ratio horaire' };
    if (caParHeure >= seuilRentabilite) return { color: 'good', text: 'Rentabilité correcte' };
    if (caParHeure >= seuilRentabilite * 0.9) return { color: 'warning', text: 'Rentabilité limite' };
    return { color: 'danger', text: 'Rentabilité faible' };
  };
  
  const statusCredit = getStatusCredit();
  const statusRentabilite = getStatusRentabilite();
  
  // Formatage monétaire avec Intl.NumberFormat
  const formatEuros = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };
  
  // Interprétation globale
  const getInterpretation = () => {
    if (statusRentabilite.color === 'success' && statusCredit.color === 'success') {
      return 'Performance excellente sur tous les axes';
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
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm font-semibold">
          <div className="flex items-center space-x-1">
            <Clock className="h-4 w-4 text-indigo-600" />
            <span className="truncate">Efficacité Workload</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-xs">{statusCredit.icon}</span>
            <span className="text-lg font-bold text-indigo-700">
              {formatEuros(caParHeure)}/h
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      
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
              {heuresCredit} h ({pourcentageCredit.toFixed(1)}%)
            </span>
          </div>
          <div className="relative">
            <Progress 
              value={pourcentageCredit} 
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
              style={{ width: `${Math.min(pourcentageCredit, 100)}%` }}
            />
          </div>
        </div>

        {/* Seuils de référence */}
        <div className="pt-2 border-t border-gray-200">
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-600">Seuil rentabilité:</span>
            <span className="font-medium text-gray-700">
              {formatEuros(seuilRentabilite)}/h
            </span>
          </div>
          <div className="flex justify-between items-center text-xs mt-1">
            <span className="text-gray-600">Seuil crédit optimal:</span>
            <span className="font-medium text-gray-700">&lt; 10%</span>
          </div>
        </div>

        {/* Statuts et interprétation */}
        <div className="flex-grow flex flex-col justify-end">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className={clsx(
                "font-medium",
                {
                  "text-green-600": statusRentabilite.color === 'success',
                  "text-blue-600": statusRentabilite.color === 'good',
                  "text-yellow-600": statusRentabilite.color === 'warning',
                  "text-red-600": statusRentabilite.color === 'danger',
                }
              )}>
                {statusRentabilite.text}
              </span>
              {statusRentabilite.color === 'success' ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : statusRentabilite.color === 'danger' ? (
                <AlertTriangle className="h-4 w-4 text-red-600" />
              ) : (
                <TrendingUp className="h-4 w-4 text-yellow-600" />
              )}
            </div>
            
            <p className="text-xs font-medium text-center text-gray-700">
              {getInterpretation()}
            </p>
            
            {data.period && (
              <p className="text-xs text-gray-500 text-center bg-gray-100 px-2 py-1 rounded-full">
                {data.period}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}