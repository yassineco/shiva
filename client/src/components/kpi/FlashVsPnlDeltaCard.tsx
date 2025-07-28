import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";
import clsx from "clsx";

interface FlashVsPnlData {
  period: string; // "Juillet 2025" ou "Semaine 29"
  flashAmount: number; // Montant Flash en euros
  pnlAmount: number; // Montant PNL en euros
  periodType: 'monthly' | 'weekly';
}

interface FlashVsPnlDeltaCardProps {
  data: FlashVsPnlData;
  className?: string;
}

export function FlashVsPnlDeltaCard({ data, className }: FlashVsPnlDeltaCardProps) {
  // Calculs des écarts
  const absoluteDelta = data.flashAmount - data.pnlAmount;
  const relativeDelta = data.pnlAmount !== 0 ? (absoluteDelta / data.pnlAmount) * 100 : 0;
  
  // Détermination du statut selon l'écart relatif
  const getStatusConfig = (relativePercent: number) => {
    const absPercent = Math.abs(relativePercent);
    
    if (absPercent < 2) {
      return {
        status: 'excellent',
        badge: '🟢',
        color: 'text-green-600',
        bgColor: 'bg-green-50 border-green-200',
        icon: CheckCircle,
        label: 'Écart faible'
      };
    } else if (absPercent < 5) {
      return {
        status: 'warning',
        badge: '🟡',
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-50 border-yellow-200',
        icon: AlertTriangle,
        label: 'Écart modéré'
      };
    } else {
      return {
        status: 'critical',
        badge: '🔴',
        color: 'text-red-600',
        bgColor: 'bg-red-50 border-red-200',
        icon: AlertTriangle,
        label: 'Écart critique'
      };
    }
  };

  const statusConfig = getStatusConfig(relativeDelta);
  const StatusIcon = statusConfig.icon;
  
  // Formatage des montants
  const formatAmount = (amount: number) => {
    if (amount >= 1000000) {
      return `${Math.round(amount / 1000)} K€`;
    }
    return `${Math.round(amount).toLocaleString('fr-FR')} €`;
  };

  const formatDelta = (delta: number) => {
    const sign = delta >= 0 ? '+' : '';
    if (Math.abs(delta) >= 1000000) {
      return `${sign}${Math.round(delta / 1000)} K€`;
    }
    return `${sign}${Math.round(delta).toLocaleString('fr-FR')} €`;
  };

  return (
    <Card className={clsx(
      "border-l-4 bg-gradient-to-br from-white to-gray-50",
      statusConfig.bgColor,
      className
    )}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <span className="text-lg font-bold text-gray-800">💰 Flash vs PNL</span>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className={clsx("text-xs font-medium", statusConfig.color)}>
              {statusConfig.badge} {statusConfig.label}
            </Badge>
            <Tooltip>
              <TooltipTrigger>
                <StatusIcon className={clsx("h-5 w-5", statusConfig.color)} />
              </TooltipTrigger>
              <TooltipContent>
                <p>Écart relatif: {Math.round(Math.abs(relativeDelta))}%</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </CardTitle>
        <p className="text-sm text-gray-600">{data.period}</p>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Bloc principal avec valeurs */}
        <div className="grid grid-cols-2 gap-4">
          {/* Flash */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="text-xs text-orange-600 font-medium mb-1">FLASH</div>
            <div className="text-2xl font-bold text-orange-700">
              {formatAmount(data.flashAmount)}
            </div>
            <div className="text-xs text-orange-500">Prévision opérationnelle</div>
          </div>

          {/* PNL */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="text-xs text-green-600 font-medium mb-1">PNL</div>
            <div className="text-2xl font-bold text-green-700">
              {formatAmount(data.pnlAmount)}
            </div>
            <div className="text-xs text-green-500">Réel facturé</div>
          </div>
        </div>

        {/* Écart et tendance */}
        <div className={clsx(
          "rounded-lg p-4 border-2",
          statusConfig.bgColor
        )}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-gray-700">Écart</div>
              <div className={clsx("text-xl font-bold", statusConfig.color)}>
                {formatDelta(absoluteDelta)}
              </div>
              <div className={clsx("text-sm font-medium", statusConfig.color)}>
                {relativeDelta >= 0 ? '+' : ''}{Math.round(relativeDelta * 10) / 10}%
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {relativeDelta > 0 ? (
                <Tooltip>
                  <TooltipTrigger>
                    <div className="flex items-center text-orange-600">
                      <TrendingUp className="h-6 w-6" />
                      <span className="text-xs ml-1">Surestimation</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Le Flash surestime le PNL de {Math.round(Math.abs(relativeDelta) * 10) / 10}%</p>
                  </TooltipContent>
                </Tooltip>
              ) : relativeDelta < 0 ? (
                <Tooltip>
                  <TooltipTrigger>
                    <div className="flex items-center text-blue-600">
                      <TrendingDown className="h-6 w-6" />
                      <span className="text-xs ml-1">Sous-estimation</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Le Flash sous-estime le PNL de {Math.round(Math.abs(relativeDelta) * 10) / 10}%</p>
                  </TooltipContent>
                </Tooltip>
              ) : (
                <div className="flex items-center text-green-600">
                  <CheckCircle className="h-6 w-6" />
                  <span className="text-xs ml-1">Parfait</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Barre de progression visuelle */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-600">
            <span>Précision Flash</span>
            <span>{100 - Math.round(Math.abs(relativeDelta))}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={clsx(
                "h-2 rounded-full transition-all duration-300",
                {
                  "bg-green-500": Math.abs(relativeDelta) < 2,
                  "bg-yellow-500": Math.abs(relativeDelta) >= 2 && Math.abs(relativeDelta) < 5,
                  "bg-red-500": Math.abs(relativeDelta) >= 5
                }
              )}
              style={{ width: `${Math.max(0, 100 - Math.abs(relativeDelta))}%` }}
            />
          </div>
        </div>

        {/* Insight contextuel */}
        <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
          <div className="text-xs text-gray-600">
            <strong>Impact:</strong> {Math.abs(relativeDelta) < 2 
              ? "Prévision fiable, pas d'ajustement nécessaire."
              : Math.abs(relativeDelta) < 5 
              ? "Écart modéré, surveiller les prochaines périodes."
              : "Écart significatif, revoir la méthode de prévision Flash."
            }
          </div>
        </div>
      </CardContent>
    </Card>
  );
}