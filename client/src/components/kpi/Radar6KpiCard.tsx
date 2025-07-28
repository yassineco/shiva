import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Tooltip } from "recharts";
import clsx from "clsx";

export interface Radar6KpiData {
  completudeBudget: number; // %
  cmRealise: number; // %
  caParHeure: number; // € (sera normalisé)
  tauxAbsence: number; // % (sera inversé)
  tauxProductivite: number; // %
  assSupImp: number; // % (sera inversé)
  period?: string;
}

interface Radar6KpiCardProps {
  data: Radar6KpiData;
  className?: string;
}

// Fonction de normalisation des KPIs
const normalizeKpis = (data: Radar6KpiData) => {
  // CA/Heure : normalisation sur base 1200€/h = 100%
  const caParHeureNormalized = Math.min((data.caParHeure / 1200) * 100, 150); // Cap à 150%
  
  // Taux d'Absence : inversion (0% = 100%, 10% = 0%)
  const tauxAbsenceNormalized = Math.max(0, 100 - (data.tauxAbsence / 10) * 100);
  
  // ASS+SUP+IMP : inversion (0% = 100%, 30% = 0%)
  const assSupImpNormalized = Math.max(0, 100 - (data.assSupImp / 30) * 100);

  return [
    {
      kpi: 'Budget',
      value: Math.round(Math.min(data.completudeBudget, 120)), // Cap à 120%
      rawValue: Math.round(data.completudeBudget),
      unit: '%',
      status: data.completudeBudget >= 95 ? 'excellent' : data.completudeBudget >= 85 ? 'good' : 'warning'
    },
    {
      kpi: 'Marge',
      value: Math.round(Math.min(data.cmRealise * 3.33, 100)), // Normalisation 30% = 100%
      rawValue: Math.round(data.cmRealise),
      unit: '%',
      status: data.cmRealise >= 28 ? 'excellent' : data.cmRealise >= 25 ? 'good' : 'warning'
    },
    {
      kpi: 'CA/Heure',
      value: Math.round(caParHeureNormalized),
      rawValue: Math.round(data.caParHeure),
      unit: '€/h',
      status: data.caParHeure >= 1300 ? 'excellent' : data.caParHeure >= 1100 ? 'good' : 'warning'
    },
    {
      kpi: 'Absence',
      value: Math.round(tauxAbsenceNormalized),
      rawValue: Math.round(data.tauxAbsence),
      unit: '%',
      status: data.tauxAbsence <= 3 ? 'excellent' : data.tauxAbsence <= 6 ? 'good' : 'warning'
    },
    {
      kpi: 'Productivité',
      value: Math.round(data.tauxProductivite),
      rawValue: Math.round(data.tauxProductivite),
      unit: '%',
      status: data.tauxProductivite >= 90 ? 'excellent' : data.tauxProductivite >= 80 ? 'good' : 'warning'
    },
    {
      kpi: 'Support',
      value: Math.round(assSupImpNormalized),
      rawValue: Math.round(data.assSupImp),
      unit: '%',
      status: data.assSupImp <= 15 ? 'excellent' : data.assSupImp <= 25 ? 'good' : 'warning'
    }
  ];
};

// Tooltip personnalisé
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-medium text-gray-800">{data.kpi}</p>
        <p className="text-sm text-gray-600">
          Score: <span className="font-bold text-blue-600">{Math.round(data.value)}/100</span>
        </p>
        <p className="text-xs text-gray-500">
          Valeur: {Math.round(data.rawValue)} {data.unit}
        </p>
      </div>
    );
  }
  return null;
};

export function Radar6KpiCard({ data, className }: Radar6KpiCardProps) {
  const normalizedData = normalizeKpis(data);
  
  // Calcul du score global (moyenne pondérée)
  const globalScore = normalizedData.reduce((acc, kpi) => acc + kpi.value, 0) / normalizedData.length;
  
  // Statut global
  const getGlobalStatus = () => {
    if (globalScore >= 85) return { color: 'excellent', text: 'Performance excellente', bgColor: 'from-green-50 to-green-100', borderColor: 'border-l-green-500' };
    if (globalScore >= 70) return { color: 'good', text: 'Performance satisfaisante', bgColor: 'from-blue-50 to-blue-100', borderColor: 'border-l-blue-500' };
    if (globalScore >= 55) return { color: 'warning', text: 'Performance à améliorer', bgColor: 'from-yellow-50 to-yellow-100', borderColor: 'border-l-yellow-500' };
    return { color: 'critical', text: 'Performance critique', bgColor: 'from-red-50 to-red-100', borderColor: 'border-l-red-500' };
  };
  
  const globalStatus = getGlobalStatus();

  return (
    <Card className={clsx(
      "rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300",
      "border-l-4 bg-gradient-to-br",
      globalStatus.bgColor,
      globalStatus.borderColor,
      className
    )}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span className="text-lg font-bold text-gray-800">📊 Radar Diagnostic Mensuel</span>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-800">{Math.round(globalScore)}</div>
            <div className="text-xs text-gray-600">Score Global</div>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Graphique Radar */}
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={normalizedData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
              <PolarGrid gridType="polygon" />
              <PolarAngleAxis 
                dataKey="kpi" 
                tick={{ fontSize: 12, fill: '#374151' }}
                className="text-xs"
              />
              <PolarRadiusAxis 
                angle={90} 
                domain={[0, 100]} 
                tick={{ fontSize: 10, fill: '#6B7280' }}
                tickCount={6}
              />
              <Radar
                name="Performance"
                dataKey="value"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.2}
                strokeWidth={2}
                dot={{ fill: '#1D4ED8', strokeWidth: 2, r: 4 }}
              />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Légende détaillée */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          {normalizedData.map((kpi, index) => (
            <div key={index} className="flex justify-between items-center">
              <span className="text-gray-600 truncate">{kpi.kpi}:</span>
              <div className="flex items-center space-x-2">
                <span className={clsx(
                  "font-medium",
                  {
                    "text-green-600": kpi.status === 'excellent',
                    "text-blue-600": kpi.status === 'good',
                    "text-yellow-600": kpi.status === 'warning'
                  }
                )}>
                  {Math.round(kpi.rawValue)}{kpi.unit === '€/h' ? '€/h' : kpi.unit === '% abs.' ? '%' : kpi.unit === '% ASS+SUP+IMP' ? '%' : kpi.unit}
                </span>
                <div className={clsx(
                  "w-2 h-2 rounded-full",
                  {
                    "bg-green-500": kpi.status === 'excellent',
                    "bg-blue-500": kpi.status === 'good',
                    "bg-yellow-500": kpi.status === 'warning'
                  }
                )} />
              </div>
            </div>
          ))}
        </div>

        {/* Statut global et période */}
        <div className="pt-3 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">{globalStatus.text}</span>
            {data.period && (
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                {data.period}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}