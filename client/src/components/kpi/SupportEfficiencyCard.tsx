import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Wrench, Users, AlertTriangle, TrendingDown, TrendingUp, HelpCircle, Clock } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from 'recharts';
import clsx from "clsx";

export interface SupportEfficiencyData {
  heuresAssistance: number; // Heures d'assistance
  heuresSupport: number; // Heures support encadrant
  heuresImproductives: number; // Heures improductives (pannes, incidents IT)
  heuresTotales: number; // Total des heures travaillées
  caParHeure: number; // CA/heure pour calcul productivité
  etpEncadrementBase: number; // ETP encadrement de base (sans ASS)
  etpAgentTotal: number; // ETP agents total
  ratioEncadrementSansAss: number; // Ratio encadrement sans ASS (%)
  period?: string;
}

interface SupportEfficiencyCardProps {
  data: SupportEfficiencyData;
  className?: string;
}

export function SupportEfficiencyCard({ data, className }: SupportEfficiencyCardProps) {
  const { 
    heuresAssistance, 
    heuresSupport, 
    heuresImproductives, 
    heuresTotales,
    caParHeure,
    etpEncadrementBase,
    etpAgentTotal,
    ratioEncadrementSansAss,
    period 
  } = data;
  
  // Calculs des KPIs
  const totalHeuresAssSup = heuresAssistance + heuresSupport + heuresImproductives;
  const pourcentageAssSup = heuresTotales > 0 ? (totalHeuresAssSup / heuresTotales) * 100 : 0;
  
  // Conversion en ETP (base 35h/semaine = 152h/mois)
  const etpAssSup = (heuresAssistance + heuresSupport) / 152;
  
  // Heures productives nettes
  const heuresProductives = heuresTotales - totalHeuresAssSup;
  const tauxProductiviteHorsAss = heuresProductives > 0 ? caParHeure * (heuresProductives / heuresTotales) : 0;
  
  // Ratio encadrement avec ASS
  const etpEncadrementAvecAss = etpEncadrementBase + etpAssSup;
  const ratioEncadrementAvecAss = etpAgentTotal > 0 ? (etpEncadrementAvecAss / etpAgentTotal) * 100 : 0;
  const ecartRatioEncadrement = ratioEncadrementAvecAss - ratioEncadrementSansAss;
  
  // Statut global selon le pourcentage ASS+SUP+IMP
  const getGlobalStatus = () => {
    if (pourcentageAssSup < 10) return { 
      color: 'success', 
      bgColor: 'bg-green-100', 
      textColor: 'text-green-700', 
      badge: 'default',
      icon: '🟢',
      text: 'Optimal'
    };
    if (pourcentageAssSup <= 15) return { 
      color: 'warning', 
      bgColor: 'bg-yellow-100', 
      textColor: 'text-yellow-700', 
      badge: 'secondary',
      icon: '🟡',
      text: 'Acceptable'
    };
    return { 
      color: 'danger', 
      bgColor: 'bg-red-100', 
      textColor: 'text-red-700', 
      badge: 'destructive',
      icon: '🔴',
      text: 'Critique'
    };
  };
  
  const globalStatus = getGlobalStatus();
  
  // Couleur globale de la carte
  const getCardBorderColor = () => {
    switch(globalStatus.color) {
      case 'success': return 'border-l-green-500 bg-gradient-to-br from-green-50 to-green-100';
      case 'warning': return 'border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100';
      case 'danger': return 'border-l-red-500 bg-gradient-to-br from-red-50 to-red-100';
      default: return 'border-l-gray-500 bg-gradient-to-br from-gray-50 to-gray-100';
    }
  };
  
  // Données pour le graphique en secteurs
  const pieData = [
    { name: 'Assistance', value: heuresAssistance, fill: '#3B82F6' },
    { name: 'Support', value: heuresSupport, fill: '#8B5CF6' },
    { name: 'Improductif', value: heuresImproductives, fill: '#EF4444' },
    { name: 'Productif', value: heuresProductives, fill: '#10B981' }
  ];
  
  // Données pour les barres horizontales
  const barData = [
    { name: 'ASS', value: heuresAssistance, color: '#3B82F6' },
    { name: 'SUP', value: heuresSupport, color: '#8B5CF6' },
    { name: 'IMP', value: heuresImproductives, color: '#EF4444' }
  ];
  
  const formatEuros = (amount: number) => {
    return `${amount.toLocaleString('fr-FR')}€`;
  };

  return (
    <TooltipProvider>
      <Card className={clsx(
        "rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300",
        "border-l-4 h-72",
        getCardBorderColor(),
        className
      )}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-sm font-semibold">
            <div className="flex items-center space-x-1">
              <Wrench className="h-4 w-4 text-indigo-600" />
              <span className="truncate">Efficacité Support</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-xs">{globalStatus.icon}</span>
              <span className="text-lg font-bold text-indigo-700">
                {pourcentageAssSup.toFixed(1)}%
              </span>
            </div>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-3 flex flex-col h-full">
          <div className="grid grid-cols-2 gap-4">
            {/* Colonne gauche - Heures détaillées */}
            <div className="space-y-2">
              {/* Heures Assistance */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-blue-50">
                <div className="flex items-center space-x-1">
                  <HelpCircle className="h-3 w-3 text-blue-600" />
                  <span className="text-xs font-medium text-blue-700">ASS</span>
                </div>
                <span className="text-sm font-bold text-blue-800">
                  {heuresAssistance}h
                </span>
              </div>
              
              {/* Heures Support */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-purple-50">
                <div className="flex items-center space-x-1">
                  <Users className="h-3 w-3 text-purple-600" />
                  <span className="text-xs font-medium text-purple-700">SUP</span>
                </div>
                <span className="text-sm font-bold text-purple-800">
                  {heuresSupport}h
                </span>
              </div>
              
              {/* Heures Improductives */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-red-50">
                <div className="flex items-center space-x-1">
                  <AlertTriangle className="h-3 w-3 text-red-600" />
                  <span className="text-xs font-medium text-red-700">IMP</span>
                </div>
                <span className="text-sm font-bold text-red-800">
                  {heuresImproductives}h
                </span>
              </div>
            </div>
            
            {/* Colonne droite - KPIs de synthèse */}
            <div className="space-y-2">
              {/* Graphique en secteurs mini */}
              <div className="h-16 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={10}
                      outerRadius={25}
                      paddingAngle={2}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              {/* ETP ASS+SUP */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="p-1 rounded text-center">
                    <div className="text-xs text-gray-600">ETP ASS+SUP</div>
                    <div className="text-sm font-bold text-gray-800">
                      {etpAssSup.toFixed(1)}
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Équivalent Temps Plein en Assistance + Support</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
          
          {/* Progress bar ASS+SUP+IMP */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-gray-600">% ASS+SUP+IMP</span>
              <Badge variant={globalStatus.badge as any} className="text-xs">
                {pourcentageAssSup.toFixed(1)}%
              </Badge>
            </div>
            <Progress 
              value={Math.min(pourcentageAssSup, 100)} 
              className="h-2"
            />
          </div>
          
          {/* Métriques productivité et encadrement */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="text-center p-1 rounded bg-gray-50">
                  <div className="text-gray-600">CA/h Hors ASS</div>
                  <div className="font-bold text-green-600">
                    {formatEuros(Math.round(tauxProductiviteHorsAss))}/h
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Productivité horaire excluant ASS/SUP</p>
              </TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="text-center p-1 rounded bg-gray-50">
                  <div className="text-gray-600">Ratio +ASS</div>
                  <div className="flex items-center justify-center space-x-1">
                    <div className="font-bold text-purple-600">
                      {ratioEncadrementAvecAss.toFixed(1)}%
                    </div>
                    {ecartRatioEncadrement > 0 ? (
                      <TrendingUp className="h-3 w-3 text-red-500" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-green-500" />
                    )}
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Ratio encadrement incluant ETP ASS+SUP</p>
                <p>Écart: {ecartRatioEncadrement > 0 ? '+' : ''}{ecartRatioEncadrement.toFixed(1)}pt</p>
              </TooltipContent>
            </Tooltip>
          </div>
          
          {/* Seuils de référence */}
          <div className="text-xs text-gray-600 border-t pt-1">
            <div className="flex justify-between">
              <span>🟢 Optimal: &lt;10%</span>
              <span>🟡 Acceptable: 10-15%</span>
              <span>🔴 Critique: &gt;15%</span>
            </div>
          </div>
          
          {/* Période */}
          <div className="mt-auto pt-2">
            {period && (
              <div className="text-center">
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  {period}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}