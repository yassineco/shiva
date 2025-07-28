import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Users, UserX, Zap, Clock } from "lucide-react";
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
    if (taux < 3) return { color: 'success', bgColor: 'bg-green-100', textColor: 'text-green-700', badge: 'default' };
    if (taux < 6) return { color: 'warning', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700', badge: 'secondary' };
    return { color: 'danger', bgColor: 'bg-red-100', textColor: 'text-red-700', badge: 'destructive' };
  };
  
  const getProductiviteStatus = (taux: number) => {
    if (taux > 90) return { color: 'success', bgColor: 'bg-green-100', textColor: 'text-green-700', badge: 'default' };
    if (taux > 85) return { color: 'warning', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700', badge: 'secondary' };
    return { color: 'danger', bgColor: 'bg-red-100', textColor: 'text-red-700', badge: 'destructive' };
  };
  
  const getDisponibiliteStatus = (taux: number) => {
    if (taux < 15) return { color: 'success', bgColor: 'bg-green-100', textColor: 'text-green-700', badge: 'default' };
    if (taux <= 20) return { color: 'warning', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700', badge: 'secondary' };
    return { color: 'danger', bgColor: 'bg-red-100', textColor: 'text-red-700', badge: 'destructive' };
  };
  
  const absenceStatus = getAbsenceStatus(tauxAbsence);
  const productiviteStatus = getProductiviteStatus(tauxProductivite);
  const disponibiliteStatus = getDisponibiliteStatus(tauxDisponibilite);
  
  // Fonction pour obtenir l'icône de statut
  const getStatusIcon = (color: string) => {
    switch(color) {
      case 'success': return '🟢';
      case 'warning': return '🟡';
      case 'danger': return '🔴';
      default: return '⚫';
    }
  };
  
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
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm font-semibold">
          <div className="flex items-center space-x-1">
            <Users className="h-4 w-4 text-blue-600" />
            <span className="truncate">Indicateurs RH</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="text-xs">
              {getStatusIcon(absenceStatus.color)}
              {getStatusIcon(productiviteStatus.color)}
              {getStatusIcon(disponibiliteStatus.color)}
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3 flex flex-col h-full">
        {/* Taux d'Absence */}
        <div className={clsx("p-2 rounded-lg", absenceStatus.bgColor)}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <UserX className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium">Taux d'Absence</span>
            </div>
            <Badge variant={absenceStatus.badge as any} className="text-xs">
              {tauxAbsence.toFixed(1)}%
            </Badge>
          </div>
          <Progress 
            value={Math.min(tauxAbsence, 15)} 
            className="h-2"
            style={{ 
              background: 'rgba(255,255,255,0.3)',
            }}
          />
          <div className="mt-1">
            <div 
              className={clsx(
                "h-2 rounded-full transition-all duration-500",
                {
                  "bg-green-500": absenceStatus.color === 'success',
                  "bg-yellow-500": absenceStatus.color === 'warning',
                  "bg-red-500": absenceStatus.color === 'danger',
                }
              )}
              style={{ width: `${Math.min((tauxAbsence / 15) * 100, 100)}%` }}
            />
          </div>
        </div>

        {/* Taux de Productivité */}
        <div className={clsx("p-2 rounded-lg", productiviteStatus.bgColor)}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium">Taux de Productivité</span>
            </div>
            <Badge variant={productiviteStatus.badge as any} className="text-xs">
              {tauxProductivite.toFixed(1)}%
            </Badge>
          </div>
          <Progress 
            value={tauxProductivite} 
            className="h-2"
            style={{ 
              background: 'rgba(255,255,255,0.3)',
            }}
          />
          <div className="mt-1">
            <div 
              className={clsx(
                "h-2 rounded-full transition-all duration-500",
                {
                  "bg-green-500": productiviteStatus.color === 'success',
                  "bg-yellow-500": productiviteStatus.color === 'warning',
                  "bg-red-500": productiviteStatus.color === 'danger',
                }
              )}
              style={{ width: `${tauxProductivite}%` }}
            />
          </div>
        </div>

        {/* Taux de Disponibilité */}
        <div className={clsx("p-2 rounded-lg", disponibiliteStatus.bgColor)}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium">Taux de Disponibilité</span>
            </div>
            <Badge variant={disponibiliteStatus.badge as any} className="text-xs">
              {tauxDisponibilite.toFixed(1)}%
            </Badge>
          </div>
          <Progress 
            value={Math.min(tauxDisponibilite, 35)} 
            className="h-2"
            style={{ 
              background: 'rgba(255,255,255,0.3)',
            }}
          />
          <div className="mt-1">
            <div 
              className={clsx(
                "h-2 rounded-full transition-all duration-500",
                {
                  "bg-green-500": disponibiliteStatus.color === 'success',
                  "bg-yellow-500": disponibiliteStatus.color === 'warning',
                  "bg-red-500": disponibiliteStatus.color === 'danger',
                }
              )}
              style={{ width: `${Math.min((tauxDisponibilite / 35) * 100, 100)}%` }}
            />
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