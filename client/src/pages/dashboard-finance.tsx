import { useState } from 'react';
import { ChartCard, LineTrend, BarStack, useKpiTimeseries } from '@/components';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, TrendingUp, DollarSign, Percent } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { DateRange } from 'react-day-picker';
import { cn } from '@/lib/utils';

export default function DashboardFinancePage() {
  const [selectedSite, setSelectedSite] = useState<number | undefined>(undefined);
  const [selectedInterval, setSelectedInterval] = useState<"day" | "week" | "month">("day");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  const { data: financeData, isLoading, error } = useKpiTimeseries({
    category: "Finance",
    interval: selectedInterval,
    site: selectedSite
  });

  const getKpiData = (kpiName: string) => {
    return financeData?.filter(item => item.kpiName === kpiName) || [];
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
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
              <span className="text-gray-500 dark:text-gray-400">Finance</span>
            </div>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
            <DollarSign className="h-8 w-8 text-green-600" />
            Dashboard Finance
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Analyse des KPI financiers : revenus, coûts et marges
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
        {/* Revenue Card */}
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenus</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {getLatestValue('revenue') ? formatCurrency(getLatestValue('revenue')!.value) : 'N/A'}
            </div>
            <div className="flex items-center text-xs">
              <TrendingUp className={cn(
                "mr-1 h-3 w-3",
                calculateTrend('revenue') >= 0 ? "text-green-600" : "text-red-600"
              )} />
              <span className={cn(
                "font-medium",
                calculateTrend('revenue') >= 0 ? "text-green-600" : "text-red-600"
              )}>
                {calculateTrend('revenue') >= 0 ? '+' : ''}{calculateTrend('revenue').toFixed(1)}%
              </span>
              <span className="text-gray-500 ml-1">vs période précédente</span>
            </div>
          </CardContent>
        </Card>

        {/* Cost per Contact Card */}
        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coût par Contact</CardTitle>
            <DollarSign className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {getLatestValue('cost_per_contact') ? formatCurrency(getLatestValue('cost_per_contact')!.value) : 'N/A'}
            </div>
            <div className="flex items-center text-xs">
              <TrendingUp className={cn(
                "mr-1 h-3 w-3",
                calculateTrend('cost_per_contact') <= 0 ? "text-green-600" : "text-red-600"
              )} />
              <span className={cn(
                "font-medium",
                calculateTrend('cost_per_contact') <= 0 ? "text-green-600" : "text-red-600"
              )}>
                {calculateTrend('cost_per_contact') >= 0 ? '+' : ''}{calculateTrend('cost_per_contact').toFixed(1)}%
              </span>
              <span className="text-gray-500 ml-1">vs période précédente</span>
            </div>
          </CardContent>
        </Card>

        {/* Margin Card */}
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Marge</CardTitle>
            <Percent className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {getLatestValue('margin') ? formatPercentage(getLatestValue('margin')!.value) : 'N/A'}
            </div>
            <div className="flex items-center text-xs">
              <TrendingUp className={cn(
                "mr-1 h-3 w-3",
                calculateTrend('margin') >= 0 ? "text-green-600" : "text-red-600"
              )} />
              <span className={cn(
                "font-medium",
                calculateTrend('margin') >= 0 ? "text-green-600" : "text-red-600"
              )}>
                {calculateTrend('margin') >= 0 ? '+' : ''}{calculateTrend('margin').toFixed(1)}%
              </span>
              <span className="text-gray-500 ml-1">vs période précédente</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      {financeData && financeData.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Trend */}
          <ChartCard
            title="Évolution des Revenus"
            stat={`${getKpiData('revenue').length} points`}
            trend={calculateTrend('revenue')}
          >
            <LineTrend
              data={getKpiData('revenue')}
              height={280}
              colors={["#10B981"]}
              showLegend={false}
              formatTooltip={(value, name) => [`${formatCurrency(value)}`, 'Revenus']}
            />
          </ChartCard>

          {/* Cost per Contact Trend */}
          <ChartCard
            title="Évolution du Coût par Contact"
            stat={`${getKpiData('cost_per_contact').length} points`}
            trend={-calculateTrend('cost_per_contact')} // Inverse car plus bas = mieux
          >
            <LineTrend
              data={getKpiData('cost_per_contact')}
              height={280}
              colors={["#F59E0B"]}
              showLegend={false}
              formatTooltip={(value, name) => [`${formatCurrency(value)}`, 'Coût/Contact']}
            />
          </ChartCard>

          {/* Margin Trend */}
          <ChartCard
            title="Évolution de la Marge"
            stat={`${getKpiData('margin').length} points`}
            trend={calculateTrend('margin')}
          >
            <LineTrend
              data={getKpiData('margin')}
              height={280}
              colors={["#3B82F6"]}
              showLegend={false}
              formatTooltip={(value, name) => [`${formatPercentage(value)}`, 'Marge']}
            />
          </ChartCard>

          {/* Combined Financial Overview */}
          <ChartCard
            title="Vue d'ensemble Financière"
            stat="3 KPIs"
            trend="stable"
          >
            <BarStack
              data={financeData}
              height={280}
              colors={["#10B981", "#F59E0B", "#3B82F6"]}
              formatTooltip={(value, name) => {
                if (name === 'revenue' || name === 'cost_per_contact') {
                  return [`${formatCurrency(value)}`, name];
                } else if (name === 'margin') {
                  return [`${formatPercentage(value)}`, 'Marge'];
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
          <span className="ml-2">Chargement des données financières...</span>
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              Aucune donnée financière disponible pour les filtres sélectionnés.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}