import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, UserCog, TrendingUp, TrendingDown, Minus } from "lucide-react";
import clsx from "clsx";

export interface StaffingStructureData {
  etpAgent: number; // ETP Agents
  etpEncadrement: number; // ETP Encadrement
  ratioEncadrementN1: number; // Ratio année précédente en %
  period?: string;
}

interface StaffingStructureCardProps {
  data: StaffingStructureData;
  className?: string;
}

export function StaffingStructureCard({ data, className }: StaffingStructureCardProps) {
  const { etpAgent, etpEncadrement, ratioEncadrementN1 } = data;
  
  // Calcul du ratio d'encadrement actuel
  const ratioEncadrement = etpAgent > 0 ? (etpEncadrement / etpAgent) * 100 : 0;
  
  // Calcul de l'écart vs N-1
  const ecartVsN1 = ratioEncadrement - ratioEncadrementN1;
  
  // Statut selon les seuils
  const getStatusRatio = (ratio: number) => {
    if (ratio < 9) return { color: 'success', bgColor: 'bg-green-100', textColor: 'text-green-700', badge: 'default' };
    if (ratio <= 11) return { color: 'warning', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700', badge: 'secondary' };
    return { color: 'danger', bgColor: 'bg-red-100', textColor: 'text-red-700', badge: 'destructive' };
  };
  
  const statusRatio = getStatusRatio(ratioEncadrement);
  
  // Statut de l'évolution
  const getEvolutionStatus = (ecart: number) => {
    if (Math.abs(ecart) < 0.1) return { 
      icon: <Minus className="h-3 w-3" />, 
      color: 'text-gray-500', 
      text: 'Stable',
      bgColor: 'bg-gray-100'
    };
    if (ecart > 0) return { 
      icon: <TrendingUp className="h-3 w-3" />, 
      color: 'text-red-500', 
      text: 'Hausse',
      bgColor: 'bg-red-50'
    };
    return { 
      icon: <TrendingDown className="h-3 w-3" />, 
      color: 'text-green-500', 
      text: 'Baisse',
      bgColor: 'bg-green-50'
    };
  };
  
  const evolutionStatus = getEvolutionStatus(ecartVsN1);
  
  // Fonction pour obtenir l'icône de statut global
  const getStatusIcon = (color: string) => {
    switch(color) {
      case 'success': return '🟢';
      case 'warning': return '🟡';
      case 'danger': return '🔴';
      default: return '⚫';
    }
  };
  
  // Couleur globale de la carte
  const getGlobalCardColor = () => {
    return statusRatio.color === 'success' ? 'border-l-green-500 bg-gradient-to-br from-green-50 to-green-100' :
           statusRatio.color === 'warning' ? 'border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100' :
           'border-l-red-500 bg-gradient-to-br from-red-50 to-red-100';
  };

  return (
    <Card className={clsx(
      "rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300",
      "border-l-4 h-72",
      getGlobalCardColor(),
      className
    )}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm font-semibold">
          <div className="flex items-center space-x-1">
            <UserCog className="h-4 w-4 text-purple-600" />
            <span className="truncate">Structure Encadrement</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-xs">{getStatusIcon(statusRatio.color)}</span>
            <span className="text-lg font-bold text-purple-700">
              {ratioEncadrement.toFixed(1)}%
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3 flex flex-col h-full">
        {/* Effectifs actuels */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-1">
              <Users className="h-4 w-4 text-gray-600" />
              <span className="text-sm text-gray-600">ETP Agent</span>
            </div>
            <p className="text-xl font-bold text-gray-800">
              {etpAgent}
            </p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center space-x-1">
              <UserCog className="h-4 w-4 text-gray-600" />
              <span className="text-sm text-gray-600">ETP Encadrement</span>
            </div>
            <p className="text-xl font-bold text-gray-800">
              {etpEncadrement}
            </p>
          </div>
        </div>

        {/* Ratio actuel */}
        <div className={clsx("p-3 rounded-lg", statusRatio.bgColor)}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Ratio Encadrement</span>
            <Badge variant={statusRatio.badge as any} className="text-xs">
              {ratioEncadrement.toFixed(1)}%
            </Badge>
          </div>
          <div className="text-xs text-gray-600 truncate">
            Formule: Encadrement ÷ Agent × 100
          </div>
        </div>

        {/* Comparaison N-1 */}
        <div className={clsx("p-3 rounded-lg", evolutionStatus.bgColor)}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Évolution vs N-1</span>
            <div className="flex items-center space-x-1">
              <span className={clsx("text-xs font-medium", evolutionStatus.color)}>
                {evolutionStatus.text}
              </span>
              <span className={evolutionStatus.color}>
                {evolutionStatus.icon}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-600">N-1: </span>
              <span className="font-medium">{ratioEncadrementN1.toFixed(1)}%</span>
            </div>
            <div>
              <span className="text-gray-600">Écart: </span>
              <span className={clsx(
                "font-medium",
                {
                  "text-green-600": ecartVsN1 < 0,
                  "text-red-600": ecartVsN1 > 0,
                  "text-gray-600": Math.abs(ecartVsN1) < 0.1,
                }
              )}>
                {ecartVsN1 > 0 ? '+' : ''}{ecartVsN1.toFixed(1)}pt
              </span>
            </div>
          </div>
        </div>

        {/* Seuils de référence */}
        <div className="pt-2 border-t border-gray-200">
          <div className="text-xs text-gray-600 space-y-1">
            <div className="flex justify-between">
              <span>🟢 Optimal:</span>
              <span>&lt; 9%</span>
            </div>
            <div className="flex justify-between">
              <span>🟡 Acceptable:</span>
              <span>9-11%</span>
            </div>
            <div className="flex justify-between">
              <span>🔴 Élevé:</span>
              <span>&gt; 11%</span>
            </div>
          </div>
        </div>

        {/* Période */}
        <div className="mt-auto pt-2">
          {data.period && (
            <div className="text-center">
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