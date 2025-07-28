import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Users, UserCheck, BarChart3, TrendingUp, TrendingDown } from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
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
    if (ratioEncadrement >= 10 && ratioEncadrement <= 15) return { color: 'success', text: 'Ratio optimal', icon: '🟢' };
    if (ratioEncadrement >= 8 && ratioEncadrement <= 18) return { color: 'warning', text: 'Ratio acceptable', icon: '🟡' };
    return { color: 'danger', text: 'Ratio déséquilibré', icon: '🔴' };
  };
  
  const status = getStatus();
  
  // Données pour le graphique en camembert
  const pieData = [
    {
      name: 'Agents',
      value: etpAgent,
      fill: '#3B82F6', // Bleu
    },
    {
      name: 'Encadrement',
      value: etpEncadrement,
      fill: '#8B5CF6', // Violet
    }
  ];
  
  // Évolution du ratio (simulé pour la démo)
  const evolutionRatio = ratioEncadrementN1 - ratioEncadrement;
  const isImprovement = Math.abs(evolutionRatio) < 0.5; // Stabilité = amélioration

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
      
      <CardContent className="space-y-3 flex flex-col h-full">
        {/* Effectifs principaux */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-gray-600">Agents</p>
            <p className="text-xl font-bold text-blue-600">
              {etpAgent}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-gray-600">Encadrement</p>
            <p className="text-xl font-bold text-purple-600">
              {etpEncadrement}
            </p>
          </div>
        </div>

        {/* Graphique en camembert */}
        <div className="h-16 flex justify-center">
          <ResponsiveContainer width={80} height={80}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={20}
                outerRadius={35}
                paddingAngle={2}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Ratio d'encadrement */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Ratio Encadrement</span>
            <span className={clsx(
              "font-bold",
              {
                "text-green-600": status.color === 'success',
                "text-yellow-600": status.color === 'warning',
                "text-red-600": status.color === 'danger',
              }
            )}>
              {ratioEncadrement.toFixed(1)}%
            </span>
          </div>
          <div className="relative">
            <Progress 
              value={Math.min(ratioEncadrement, 25)} 
              className="h-3 bg-gray-200"
            />
            <div 
              className={clsx(
                "absolute top-0 left-0 h-3 rounded-full transition-all duration-500",
                {
                  "bg-green-500": status.color === 'success',
                  "bg-yellow-500": status.color === 'warning',
                  "bg-red-500": status.color === 'danger',
                }
              )}
              style={{ width: `${Math.min((ratioEncadrement / 25) * 100, 100)}%` }}
            />
          </div>
        </div>

        {/* Évolution et statut */}
        <div className="pt-2 border-t border-gray-200">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">vs N-1:</span>
            <div className="flex items-center space-x-2">
              {isImprovement ? (
                <TrendingUp className="h-3 w-3 text-green-600" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-600" />
              )}
              <span className={clsx(
                "font-medium text-xs",
                {
                  "text-green-600": isImprovement,
                  "text-red-600": !isImprovement,
                }
              )}>
                {evolutionRatio > 0 ? '+' : ''}{evolutionRatio.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Résumé et période */}
        <div className="mt-auto">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <span className="text-xs">{status.icon}</span>
            <span className="text-xs font-medium text-center truncate">
              {status.text}
            </span>
          </div>
          
          <div className="text-center text-xs text-gray-500">
            <span className="font-medium">{totalEtp}</span> collaborateurs au total
          </div>
          
          {data.period && (
            <div className="text-center mt-1">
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