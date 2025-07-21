import { useState } from 'react';
import { ChartCard, LineTrend, BarStack, useKpiTimeseries } from '@/components';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function AnalyticsPage() {
  const [selectedCategory, setSelectedCategory] = useState<"Finance" | "Production" | "RH" | "Qualite" | "Televente">("Finance");
  const [selectedInterval, setSelectedInterval] = useState<"day" | "week" | "month">("day");
  const [selectedSite, setSelectedSite] = useState<number | undefined>(undefined);

  const { data: timeseriesData, isLoading, error } = useKpiTimeseries({
    category: selectedCategory,
    interval: selectedInterval,
    site: selectedSite
  });

  const calculateTrend = (data: any[]) => {
    if (!data || data.length < 2) return 0;
    const sorted = data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const latest = sorted[sorted.length - 1];
    const previous = sorted[sorted.length - 2];
    return ((latest.value - previous.value) / previous.value) * 100;
  };

  const getLatestValue = (data: any[], kpiName: string) => {
    const kpiData = data.filter(item => item.kpiName === kpiName);
    if (!kpiData.length) return null;
    const sorted = kpiData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return sorted[0];
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-800 dark:text-red-200">
            Erreur lors du chargement des données : {error.message}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Analytics SHIVA
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Analyse avancée des KPI par catégorie et tendances temporelles
          </p>
        </div>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Filtres d'analyse</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Catégorie</label>
              <Select 
                value={selectedCategory} 
                onValueChange={(value: "Finance" | "Production" | "RH" | "Qualite" | "Televente") => setSelectedCategory(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="Production">Production</SelectItem>
                  <SelectItem value="RH">RH</SelectItem>
                  <SelectItem value="Qualite">Qualité</SelectItem>
                  <SelectItem value="Televente">Télévente</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Intervalle</label>
              <Select 
                value={selectedInterval} 
                onValueChange={(value: "day" | "week" | "month") => setSelectedInterval(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Par jour</SelectItem>
                  <SelectItem value="week">Par semaine</SelectItem>
                  <SelectItem value="month">Par mois</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Site (optionnel)</label>
              <Select 
                value={selectedSite?.toString() || "all"} 
                onValueChange={(value) => setSelectedSite(value === "all" ? undefined : parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les sites</SelectItem>
                  <SelectItem value="1">Palmier</SelectItem>
                  <SelectItem value="2">Marina</SelectItem>
                  <SelectItem value="3">Maarif</SelectItem>
                  <SelectItem value="4">Atlas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Chargement des données...</span>
        </div>
      ) : timeseriesData && timeseriesData.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Line Trend Chart */}
          <ChartCard
            title={`Tendances ${selectedCategory} - Courbes`}
            stat={`${timeseriesData.length} points`}
            trend={calculateTrend(timeseriesData)}
          >
            <LineTrend
              data={timeseriesData}
              height={250}
              colors={["#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6"]}
            />
          </ChartCard>

          {/* Bar Stack Chart */}
          <ChartCard
            title={`Tendances ${selectedCategory} - Barres empilées`}
            stat={`${new Set(timeseriesData.map(d => d.kpiName)).size} KPIs`}
            trend="stable"
          >
            <BarStack
              data={timeseriesData}
              height={250}
              colors={["#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6"]}
            />
          </ChartCard>

          {/* KPI Summary Cards */}
          {Array.from(new Set(timeseriesData.map(d => d.kpiName))).map(kpiName => {
            const latest = getLatestValue(timeseriesData, kpiName);
            const kpiData = timeseriesData.filter(d => d.kpiName === kpiName);
            const trend = calculateTrend(kpiData);
            
            return (
              <ChartCard
                key={kpiName}
                title={`${kpiName} - Évolution détaillée`}
                stat={latest ? `${latest.value} ${latest.unit}` : "N/A"}
                trend={trend}
              >
                <LineTrend
                  data={kpiData}
                  height={200}
                  colors={["#3B82F6"]}
                  showLegend={false}
                />
              </ChartCard>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              Aucune donnée disponible pour les filtres sélectionnés.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}