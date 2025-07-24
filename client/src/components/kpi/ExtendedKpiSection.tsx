import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { TrendingUp, TrendingDown, Clock, Calculator, Users, DollarSign } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// Types pour les nouveaux KPIs étendus
interface ExtendedKpi {
  name: string;
  label: string;
  value: number;
  unit: string;
  domain: string;
  trend?: number;
  target?: number;
  status?: 'good' | 'warning' | 'critical';
}

interface ExtendedKpiSectionProps {
  kpiData: ExtendedKpi[];
  timeSeriesData?: any[];
  isLoading?: boolean;
}

// Composant pour afficher un KPI individuel avec son statut
function KpiCard({ kpi }: { kpi: ExtendedKpi }) {
  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'good': return 'bg-green-100 text-green-800 border-green-200';
      case 'warning': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatValue = (value: number, unit: string) => {
    if (unit === 'EUR') {
      return `${(value / 1000).toFixed(0)}K€`;
    } else if (unit === 'MAD') {
      return `${(value / 1000).toFixed(0)}K MAD`;
    } else if (unit === '%') {
      return `${value.toFixed(1)}%`;
    } else if (unit === 'hours') {
      return `${value.toLocaleString()}h`;
    } else if (unit === 'ratio') {
      return value.toFixed(2);
    }
    return `${value.toLocaleString()} ${unit}`;
  };

  const getTrendIcon = () => {
    if (!kpi.trend) return null;
    return kpi.trend > 0 ? 
      <TrendingUp className="h-4 w-4 text-green-600" /> : 
      <TrendingDown className="h-4 w-4 text-red-600" />;
  };

  const getDomainIcon = () => {
    switch (kpi.domain) {
      case 'Finance': return <DollarSign className="h-5 w-5 text-green-600" />;
      case 'RH': return <Users className="h-5 w-5 text-blue-600" />;
      default: return <Calculator className="h-5 w-5 text-gray-600" />;
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            {getDomainIcon()}
            <span className="text-sm font-medium text-gray-600">{kpi.label}</span>
          </div>
          {kpi.status && (
            <Badge className={getStatusColor(kpi.status)}>
              {kpi.status}
            </Badge>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold">
            {formatValue(kpi.value, kpi.unit)}
          </div>
          <div className="flex items-center space-x-1">
            {getTrendIcon()}
            {kpi.trend && (
              <span className={`text-sm ${kpi.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {kpi.trend > 0 ? '+' : ''}{kpi.trend.toFixed(1)}%
              </span>
            )}
          </div>
        </div>
        
        {kpi.target && (
          <div className="mt-2 text-xs text-gray-500">
            Objectif: {formatValue(kpi.target, kpi.unit)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Composant principal pour la section KPIs étendus
export default function ExtendedKpiSection({ kpiData, timeSeriesData, isLoading }: ExtendedKpiSectionProps) {
  console.log('🔍 ExtendedKpiSection rendering with', kpiData?.length, 'KPIs');
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!kpiData || kpiData.length === 0) {
    return (
      <Card className="p-8 text-center">
        <CardContent>
          <p className="text-gray-500">Aucune donnée KPI étendue disponible</p>
        </CardContent>
      </Card>
    );
  }

  // Filtrer les KPIs par domaine
  const financeKpis = kpiData.filter(kpi => kpi.domain === 'Finance');
  const rhKpis = kpiData.filter(kpi => kpi.domain === 'RH');

  // Données pour graphique CA vs Budget (en Euros)
  const financialTrendData = [
    { name: 'Jan', ca: 144000, budget: 136500, cm_realized: 28.5, cm_budgeted: 30.0 },
    { name: 'Fév', ca: 147500, budget: 141000, cm_realized: 29.2, cm_budgeted: 30.0 },
    { name: 'Mar', ca: 159000, budget: 145500, cm_realized: 31.1, cm_budgeted: 30.0 },
    { name: 'Avr', ca: 152800, budget: 150000, cm_realized: 27.8, cm_budgeted: 30.0 }
  ];

  // Données pour graphique RH
  const rhTrendData = [
    { name: 'S1', productivity: 78, availability: 89, absenteeism: 8.2 },
    { name: 'S2', productivity: 82, availability: 92, absenteeism: 6.8 },
    { name: 'S3', productivity: 85, availability: 94, absenteeism: 5.9 },
    { name: 'S4', productivity: 87, availability: 96, absenteeism: 4.5 }
  ];

  return (
    <div className="space-y-8 bg-white p-6 rounded-lg shadow-lg border-2 border-green-300 min-h-[600px]">
      <div className="text-lg font-bold text-green-800 mb-4 bg-green-100 p-3 rounded">
        ✅ COMPOSANT EXTENDED KPI SECTION CHARGÉ - {kpiData.length} KPIs
      </div>
      
      {/* Section Finance Avancée */}
      <div>
        <h3 className="text-2xl font-bold mb-6 flex items-center">
          <DollarSign className="h-6 w-6 mr-2 text-green-600" />
          Finance & Budget Avancé
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {financeKpis.map((kpi, index) => (
            <KpiCard key={index} kpi={kpi} />
          ))}
        </div>

        {/* Graphique CA vs Budget */}
        <Card>
          <CardHeader>
            <CardTitle>CA vs Budget & Contribution Margin (4 mois)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={financialTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" orientation="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip 
                  formatter={(value: any, name: string) => {
                    if (name.includes('ca') || name.includes('budget')) {
                      return [`${(value / 1000).toFixed(0)}K€`, name];
                    }
                    return [`${value}%`, name];
                  }}
                />
                <Line yAxisId="left" type="monotone" dataKey="ca" stroke="#10b981" strokeWidth={3} name="CA Réalisé" />
                <Line yAxisId="left" type="monotone" dataKey="budget" stroke="#6b7280" strokeDasharray="5 5" name="Budget" />
                <Line yAxisId="right" type="monotone" dataKey="cm_realized" stroke="#f59e0b" strokeWidth={2} name="CM Réalisé %" />
                <Line yAxisId="right" type="monotone" dataKey="cm_budgeted" stroke="#ef4444" strokeDasharray="3 3" name="CM Budgeté %" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Section RH Avancée */}
      <div>
        <h3 className="text-2xl font-bold mb-6 flex items-center">
          <Users className="h-6 w-6 mr-2 text-blue-600" />
          Ressources Humaines Avancé
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {rhKpis.map((kpi, index) => (
            <KpiCard key={index} kpi={kpi} />
          ))}
        </div>

        {/* Graphique RH Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Indicateurs de Performance RH</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={rhTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value: any) => [`${value}%`, '']} />
                  <Bar dataKey="productivity" fill="#10b981" name="Productivité" />
                  <Bar dataKey="availability" fill="#3b82f6" name="Disponibilité" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Évolution Absentéisme</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={rhTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value: any) => [`${value}%`, 'Absentéisme']} />
                  <Line type="monotone" dataKey="absenteeism" stroke="#ef4444" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tableau récapitulatif */}
      <Card>
        <CardHeader>
          <CardTitle>📊 Tableau de Bord Récapitulatif - Indicateurs Étendus</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Indicateur</th>
                  <th className="text-left p-2">Domaine</th>
                  <th className="text-right p-2">Valeur Actuelle</th>
                  <th className="text-right p-2">Objectif</th>
                  <th className="text-right p-2">Variation N-1</th>
                  <th className="text-center p-2">Statut</th>
                </tr>
              </thead>
              <tbody>
                {kpiData.map((kpi, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="p-2 font-medium">{kpi.label}</td>
                    <td className="p-2">
                      <Badge variant="outline" className={
                        kpi.domain === 'Finance' ? 'border-green-200 text-green-700' : 'border-blue-200 text-blue-700'
                      }>
                        {kpi.domain}
                      </Badge>
                    </td>
                    <td className="p-2 text-right font-mono">
                      {kpi.unit === 'MAD' ? `${(kpi.value / 1000).toFixed(0)}K` : 
                       kpi.unit === '%' ? `${kpi.value.toFixed(1)}%` :
                       kpi.unit === 'ratio' ? kpi.value.toFixed(2) :
                       kpi.value.toLocaleString()} {kpi.unit}
                    </td>
                    <td className="p-2 text-right text-gray-600">
                      {kpi.target ? 
                        (kpi.unit === 'MAD' ? `${(kpi.target / 1000).toFixed(0)}K` : 
                         kpi.unit === '%' ? `${kpi.target.toFixed(1)}%` :
                         kpi.target.toLocaleString()) : 
                        '-'}
                    </td>
                    <td className="p-2 text-right">
                      {kpi.trend ? (
                        <span className={kpi.trend > 0 ? 'text-green-600' : 'text-red-600'}>
                          {kpi.trend > 0 ? '+' : ''}{kpi.trend.toFixed(1)}%
                        </span>
                      ) : '-'}
                    </td>
                    <td className="p-2 text-center">
                      {kpi.status && (
                        <Badge className={
                          kpi.status === 'good' ? 'bg-green-100 text-green-700' :
                          kpi.status === 'warning' ? 'bg-orange-100 text-orange-700' :
                          'bg-red-100 text-red-700'
                        }>
                          {kpi.status}
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}