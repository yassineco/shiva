import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Wrench, AlertTriangle, Clock, Users } from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import clsx from "clsx";

export interface SupportEfficiencyData {
  heuresAssistance: number;
  heuresSupport: number;
  heuresImproductives: number;
  period?: string;
}

interface SupportEfficiencyCardProps {
  data: SupportEfficiencyData;
  className?: string;
}

export function SupportEfficiencyCard({ data, className }: SupportEfficiencyCardProps) {
  const { heuresAssistance, heuresSupport, heuresImproductives } = data;
  
  // Calcul des KPIs
  const totalHeures = heuresAssistance + heuresSupport + heuresImproductives;
  const tauxEfficacite = totalHeures > 0 ? ((heuresAssistance + heuresSupport) / totalHeures) * 100 : 0;
  const tauxImproductivite = totalHeures > 0 ? (heuresImproductives / totalHeures) * 100 : 0;
  const pourcentageCumule = totalHeures > 0 ? (totalHeures / 2200) * 100 : 0; // Sur 2200h de référence
  
  // Conversion ETP (base 151,67 heures/mois)
  const etpAssSupport = (heuresAssistance + heuresSupport) / 151.67;
  
  // Calcul de productivité hors ASS (simulé pour démo)
  const caHorsSansAss = 26.5; // €/h sans ASS
  const caAvecAss = 24.8; // €/h avec ASS
  const impactProductivite = ((caHorsSansAss - caAvecAss) / caHorsSansAss) * 100;
  
  // Ratio encadrement avec ASS (simulé)
  const ratioEncadrementSansAss = 12.5;
  const ratioEncadrementAvecAss = 14.2;
  const ecartRatio = ratioEncadrementAvecAss - ratioEncadrementSansAss;
  
  // Détermination du statut selon le taux d'efficacité
  const getStatus = () => {
    if (pourcentageCumule < 10) return { color: 'success', text: 'Excellent contrôle', icon: '🟢' };
    if (pourcentageCumule <= 15) return { color: 'warning', text: 'Situation acceptable', icon: '🟡' };
    return { color: 'danger', text: 'Dérive significative', icon: '🔴' };
  };
  
  const status = getStatus();
  
  // Données pour le graphique en camembert
  const pieData = [
    {
      name: 'Assistance',
      value: heuresAssistance,
      fill: '#3B82F6', // Bleu
    },
    {
      name: 'Support',
      value: heuresSupport,
      fill: '#10B981', // Vert
    },
    {
      name: 'Improductives',
      value: heuresImproductives,
      fill: '#EF4444', // Rouge
    }
  ];

  return (
    <TooltipProvider>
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
        
        <CardContent className="space-y-2 flex flex-col h-full text-xs">
          {/* Section horaires */}
          <div className="grid grid-cols-3 gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="text-center p-1 bg-blue-100 rounded">
                  <Wrench className="h-3 w-3 mx-auto mb-1 text-blue-600" />
                  <div className="font-bold text-blue-600">{heuresAssistance}h</div>
                  <div className="text-xs text-gray-600">ASS</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Heures d'assistance opérationnelle</p>
              </TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="text-center p-1 bg-green-100 rounded">
                  <Users className="h-3 w-3 mx-auto mb-1 text-green-600" />
                  <div className="font-bold text-green-600">{heuresSupport}h</div>
                  <div className="text-xs text-gray-600">SUP</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Heures de support encadrement</p>
              </TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="text-center p-1 bg-red-100 rounded">
                  <AlertTriangle className="h-3 w-3 mx-auto mb-1 text-red-600" />
                  <div className="font-bold text-red-600">{heuresImproductives}h</div>
                  <div className="text-xs text-gray-600">IMP</div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Heures improductives (pannes, incidents IT)</p>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Graphique en camembert compact */}
          <div className="h-12 flex justify-center">
            <ResponsiveContainer width={60} height={60}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={15}
                  outerRadius={25}
                  paddingAngle={1}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* KPIs de synthèse */}
          <div className="space-y-2">
            {/* % ASS + SUP + IMP */}
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-600">% ASS+SUP+IMP:</span>
              <Badge variant={status.color === 'success' ? 'default' : status.color === 'warning' ? 'secondary' : 'destructive'} 
                     className="text-xs px-2 py-0">
                {pourcentageCumule.toFixed(1)}%
              </Badge>
            </div>
            
            <Progress 
              value={Math.min(pourcentageCumule, 20)} 
              className="h-2"
            />

            {/* ETP ASS + SUP */}
            <div className="flex justify-between text-xs">
              <span className="text-gray-600">ETP ASS+SUP:</span>
              <span className="font-medium">{etpAssSupport.toFixed(1)}</span>
            </div>

            {/* Taux de productivité hors ASS */}
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">CA/h sans ASS:</span>
                  <span className={clsx(
                    "font-medium",
                    impactProductivite > 5 ? "text-red-600" : "text-green-600"
                  )}>
                    {caHorsSansAss.toFixed(1)}€/h
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Productivité calculée en excluant les heures ASS/SUP</p>
              </TooltipContent>
            </Tooltip>

            {/* Ratio encadrement avec ASS */}
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Ratio avec ASS:</span>
                  <div className="flex items-center space-x-1">
                    <span className="font-medium">{ratioEncadrementAvecAss.toFixed(1)}%</span>
                    <Badge variant={ecartRatio > 1 ? 'destructive' : 'secondary'} 
                           className="text-xs px-1 py-0">
                      +{ecartRatio.toFixed(1)}%
                    </Badge>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Ratio d'encadrement tenant compte des ETP dédiés à l'assistance</p>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Résumé et période */}
          <div className="mt-auto pt-2 border-t border-gray-200">
            <div className="flex items-center justify-center space-x-2 mb-1">
              <span className="text-xs">{status.icon}</span>
              <span className="text-xs font-medium text-center truncate">
                {status.text}
              </span>
            </div>
            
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
    </TooltipProvider>
  );
}