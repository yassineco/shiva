import { useState } from 'react';
import { ChartCard, LineTrend, BarStack, useKpiTimeseries } from '@/components';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, TrendingUp, Clock, Users, Award } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { DateRange } from 'react-day-picker';
import { cn } from '@/lib/utils';

export default function DashboardProductionPage() {
  const [selectedSite, setSelectedSite] = useState<number | undefined>(undefined);
  const [selectedInterval, setSelectedInterval] = useState<"day" | "week" | "month">("day");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  const { data: productionData, isLoading, error } = useKpiTimeseries({
    category: "Production",
    interval: selectedInterval,
    site: selectedSite
  });

  const getKpiData = (kpiName: string) => {
    return productionData?.filter(item => item.kpiName === kpiName) || [];
  };

  const getLatestValue = (kpiName: string) => {
    const kpiData = getKpiData(kpiName);
    if (!kpiData.length) return null;
    const sorted = kpiData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return sorted[0];
  };

  const calculateTrend = (kpiName: string) => {
    const kpiData = getKpiData(kpiName);
    if (kpiData.length < 2) return 0;
    const sorted = kpiData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const latest = sorted[sorted.length - 1];
    const previous = sorted[sorted.length - 2];
    return ((latest.value - previous.value) / previous.value) * 100;
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatPercentage = (value: number) => {
    // Ensure the value is reasonable for a percentage (0-100)
    const clampedValue = Math.max(0, Math.min(100, value));
    return `${clampedValue.toFixed(1)}%`;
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
      {/* Breadcrumb */}
      <nav className="flex" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li className="inline-flex items-center">
            <span className="text-gray-700 dark:text-gray-300">Dashboard</span>
          </li>
          <li>
            <div className="flex items-center">
              <span className="mx-2 text-gray-400">/</span>
              <span className="text-gray-500 dark:text-gray-400">Production</span>
            </div>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            Dashboard Production
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Analyse des KPI de production : AHT, occupation et qualité
          </p>
        </div>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Filtres et Période</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Site</label>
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
              <label className="block text-sm font-medium mb-2">Période</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !dateRange && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange?.from ? (
                      dateRange.to ? (
                        <>
                          {format(dateRange.from, "dd MMM", { locale: fr })} -{" "}
                          {format(dateRange.to, "dd MMM yyyy", { locale: fr })}
                        </>
                      ) : (
                        format(dateRange.from, "dd MMM yyyy", { locale: fr })
                      )
                    ) : (
                      <span>Choisir une période</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* AHT Card */}
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AHT Moyen</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {getLatestValue('AHT') ? formatDuration(getLatestValue('AHT')!.value) : 'N/A'}
            </div>
            <div className="flex items-center text-xs">
              <TrendingUp className={cn(
                "mr-1 h-3 w-3",
                calculateTrend('AHT') <= 0 ? "text-green-600" : "text-red-600"
              )} />
              <span className={cn(
                "font-medium",
                calculateTrend('AHT') <= 0 ? "text-green-600" : "text-red-600"
              )}>
                {calculateTrend('AHT') >= 0 ? '+' : ''}{calculateTrend('AHT').toFixed(1)}%
              </span>
              <span className="text-gray-500 ml-1">vs période précédente</span>
            </div>
          </CardContent>
        </Card>

        {/* Occupancy Card */}
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupation</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {getLatestValue('Occupancy') ? formatPercentage(getLatestValue('Occupancy')!.value) : 'N/A'}
            </div>
            <div className="flex items-center text-xs">
              <TrendingUp className={cn(
                "mr-1 h-3 w-3",
                calculateTrend('Occupancy') >= 0 ? "text-green-600" : "text-red-600"
              )} />
              <span className={cn(
                "font-medium",
                calculateTrend('Occupancy') >= 0 ? "text-green-600" : "text-red-600"
              )}>
                {calculateTrend('Occupancy') >= 0 ? '+' : ''}{calculateTrend('Occupancy').toFixed(1)}%
              </span>
              <span className="text-gray-500 ml-1">vs période précédente</span>
            </div>
          </CardContent>
        </Card>

        {/* QA Score Card */}
        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Score Qualité</CardTitle>
            <Award className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {getLatestValue('QA_score') ? formatPercentage(getLatestValue('QA_score')!.value) : 'N/A'}
            </div>
            <div className="flex items-center text-xs">
              <TrendingUp className={cn(
                "mr-1 h-3 w-3",
                calculateTrend('QA_score') >= 0 ? "text-green-600" : "text-red-600"
              )} />
              <span className={cn(
                "font-medium",
                calculateTrend('QA_score') >= 0 ? "text-green-600" : "text-red-600"
              )}>
                {calculateTrend('QA_score') >= 0 ? '+' : ''}{calculateTrend('QA_score').toFixed(1)}%
              </span>
              <span className="text-gray-500 ml-1">vs période précédente</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      {productionData && productionData.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AHT Trend */}
          <ChartCard
            title="Évolution du Temps de Traitement (AHT)"
            stat={`${getKpiData('AHT').length} points`}
            trend={-calculateTrend('AHT')} // Inverse car plus bas = mieux
          >
            <LineTrend
              data={getKpiData('AHT')}
              height={280}
              colors={["#3B82F6"]}
              showLegend={false}
              formatTooltip={(value, name) => [`${formatDuration(value)}`, 'AHT']}
            />
          </ChartCard>

          {/* Occupancy Trend */}
          <ChartCard
            title="Évolution de l'Occupation"
            stat={`${getKpiData('Occupancy').length} points`}
            trend={calculateTrend('Occupancy')}
          >
            <LineTrend
              data={getKpiData('Occupancy')}
              height={280}
              colors={["#10B981"]}
              showLegend={false}
              formatTooltip={(value, name) => [`${formatPercentage(value)}`, 'Occupation']}
            />
          </ChartCard>

          {/* QA Score Trend */}
          <ChartCard
            title="Évolution du Score Qualité"
            stat={`${getKpiData('QA_score').length} points`}
            trend={calculateTrend('QA_score')}
          >
            <LineTrend
              data={getKpiData('QA_score')}
              height={280}
              colors={["#8B5CF6"]}
              showLegend={false}
              formatTooltip={(value, name) => [`${formatPercentage(value)}`, 'Score QA']}
            />
          </ChartCard>

          {/* Combined Production Overview */}
          <ChartCard
            title="Vue d'ensemble Production"
            stat="3 KPIs"
            trend="stable"
          >
            <BarStack
              data={productionData}
              height={280}
              colors={["#3B82F6", "#10B981", "#8B5CF6"]}
              formatTooltip={(value, name) => {
                if (name === 'AHT') {
                  return [`${formatDuration(value)}`, 'AHT'];
                } else {
                  return [`${formatPercentage(value)}`, name];
                }
              }}
            />
          </ChartCard>
        </div>
      ) : isLoading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-2">Chargement des données de production...</span>
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              Aucune donnée de production disponible pour les filtres sélectionnés.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}