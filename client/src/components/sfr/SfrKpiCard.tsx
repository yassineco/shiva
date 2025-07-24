import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

interface SfrKpi {
  current: number | null;
  target: number | null;
  status: 'good' | 'warning' | 'critical' | 'neutral';
}

interface SfrSubActivity {
  name: string;
  kpis: {
    absence: SfrKpi;
    cahVvHl: SfrKpi;
    pmLVal: SfrKpi;
    sphVvHl: SfrKpi;
    occupation: SfrKpi;
    activation: SfrKpi;
    churnMobile30j: SfrKpi;
    issat: SfrKpi;
    plm: SfrKpi;
    tauxInq: SfrKpi;
  };
}

interface SfrKpiCardProps {
  subActivity: SfrSubActivity;
}

const kpiLabels = {
  absence: 'Absence',
  cahVvHl: 'CAH VV HL',
  pmLVal: 'PM L VAL',
  sphVvHl: 'SPH VV HL',
  occupation: 'Occupation',
  activation: 'Activation',
  churnMobile30j: 'Churn Mobile 30j',
  issat: 'I-SSAT',
  plm: 'PLM',
  tauxInq: 'Taux Inq.'
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'good': return 'text-green-600';
    case 'warning': return 'text-orange-600';
    case 'critical': return 'text-red-600';
    default: return 'text-gray-600';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'good': return <CheckCircle className="h-3 w-3 text-green-500" />;
    case 'warning': return <AlertTriangle className="h-3 w-3 text-orange-500" />;
    case 'critical': return <AlertTriangle className="h-3 w-3 text-red-500" />;
    default: return null;
  }
};

export function SfrKpiCard({ subActivity }: SfrKpiCardProps) {
  // Protection contre les valeurs undefined
  if (!subActivity || !subActivity.kpis) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-sm">Données non disponibles</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">Aucune donnée disponible pour cette sous-activité.</p>
        </CardContent>
      </Card>
    );
  }

  const goodKpis = Object.values(subActivity.kpis).filter(kpi => kpi.status === 'good').length;
  const totalKpis = Object.values(subActivity.kpis).length;
  const performanceScore = totalKpis > 0 ? Math.round((goodKpis / totalKpis) * 100) : 0;

  return (
    <Card className={`bg-gradient-to-br ${
      subActivity.name === 'CQTE' ? 'from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20' :
      subActivity.name === 'LEADS' ? 'from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20' :
      'from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20'
    }`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <span className={`font-bold ${
            subActivity.name === 'CQTE' ? 'text-blue-700 dark:text-blue-300' :
            subActivity.name === 'LEADS' ? 'text-green-700 dark:text-green-300' :
            'text-purple-700 dark:text-purple-300'
          }`}>
            {subActivity.name}
          </span>
          <div className="flex items-center space-x-1">
            <span className="text-sm font-medium">{performanceScore}%</span>
            {performanceScore >= 70 ? (
              <CheckCircle className="h-4 w-4 text-green-500" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {/* KPIs principaux en grid */}
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(subActivity.kpis).map(([key, kpi]) => (
            <div key={key} className="flex justify-between items-center text-xs">
              <span className="text-gray-600 truncate">{kpiLabels[key as keyof typeof kpiLabels]}</span>
              <div className="flex items-center space-x-1">
                <span className={`font-medium ${getStatusColor(kpi.status)}`}>
                  {kpi.current !== null ? (
                    typeof kpi.current === 'number' && kpi.current < 1 && kpi.current > 0 ? 
                    kpi.current.toFixed(2) : 
                    kpi.current
                  ) : 'N/A'}
                  {kpi.current !== null && ['absence', 'occupation', 'activation', 'plm', 'tauxInq'].includes(key) && '%'}
                </span>
                {getStatusIcon(kpi.status)}
              </div>
            </div>
          ))}
        </div>
        
        {/* Barre de performance */}
        <div className="mt-3 pt-2 border-t border-gray-200 dark:border-gray-600">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>Performance Globale</span>
            <span>{goodKpis}/{totalKpis} KPIs OK</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${
                performanceScore >= 80 ? 'bg-green-500' :
                performanceScore >= 60 ? 'bg-orange-500' : 'bg-red-500'
              }`}
              style={{ width: `${performanceScore}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}