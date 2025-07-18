import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Header } from "../components/layout/header";
import { AlertPanel } from "../components/layout/alert-panel";
import { KpiCard } from "../components/dashboard/kpi-card";
import { TrendChart } from "../components/dashboard/trend-chart";
import { SitePerformanceComponent } from "../components/dashboard/site-performance";
import { ProgramTable } from "../components/dashboard/program-table";
import { DashboardSummary, ChartDataPoint } from "../types";
import { useWebSocket } from "../hooks/use-websocket";

export default function Dashboard() {
  const [dateRange, setDateRange] = useState("Last 30 days");
  const [selectedKpi, setSelectedKpi] = useState("All KPIs");
  
  const { data: summary, refetch } = useQuery<DashboardSummary>({
    queryKey: ["/api/dashboard/summary"],
  });

  const { data: kpiHistory = [] } = useQuery<any[]>({
    queryKey: ["/api/kpi"],
  });

  const { on } = useWebSocket();

  useEffect(() => {
    const unsubscribe = on('kpiUpdate', () => {
      refetch();
    });

    return unsubscribe;
  }, [on, refetch]);

  // Transform KPI history data for chart
  const groupedData = kpiHistory
    .reduce((acc, item) => {
      const dateKey = new Date(item.date).toISOString().split('T')[0];
      
      if (!acc[dateKey]) {
        acc[dateKey] = {
          date: dateKey,
          aht: [],
          occupancy: [],
          qaScore: [],
          costPerContact: [],
          margin: [],
          csat: [],
        };
      }
      
      acc[dateKey].aht.push(parseFloat(item.aht || '0'));
      acc[dateKey].occupancy.push(parseFloat(item.occupancy || '0'));
      acc[dateKey].qaScore.push(parseFloat(item.qaScore || '0'));
      acc[dateKey].costPerContact.push(parseFloat(item.costPerContact || '0'));
      acc[dateKey].margin.push(parseFloat(item.margin || '0'));
      acc[dateKey].csat.push(parseFloat(item.csat || '0'));
      
      return acc;
    }, {} as Record<string, any>);

  const chartData: ChartDataPoint[] = Object.values(groupedData)
    .map((item: any) => ({
      date: item.date,
      aht: item.aht.reduce((a: number, b: number) => a + b, 0) / item.aht.length,
      occupancy: item.occupancy.reduce((a: number, b: number) => a + b, 0) / item.occupancy.length,
      qaScore: item.qaScore.reduce((a: number, b: number) => a + b, 0) / item.qaScore.length,
      costPerContact: item.costPerContact.reduce((a: number, b: number) => a + b, 0) / item.costPerContact.length,
      margin: item.margin.reduce((a: number, b: number) => a + b, 0) / item.margin.length,
      csat: item.csat.reduce((a: number, b: number) => a + b, 0) / item.csat.length,
    }))
    .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-30); // Last 30 days

  const handleRefresh = () => {
    refetch();
  };

  const headerActions = (
    <>
      <select 
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        value={dateRange}
        onChange={(e) => setDateRange(e.target.value)}
      >
        <option>Last 7 days</option>
        <option>Last 30 days</option>
        <option>Last 90 days</option>
      </select>
      
      <button 
        onClick={handleRefresh}
        className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90"
      >
        <i className="fas fa-sync-alt mr-2"></i>
        Refresh
      </button>
    </>
  );

  if (!summary) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex">
      <div className="flex-1 mr-80">
        <Header
          title="Global Overview"
          subtitle="Real-time KPI monitoring across all sites and programs"
          actions={headerActions}
        />
        
        <div className="p-6">
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
            <KpiCard
              title="AHT"
              subtitle="Average Handle Time"
              value={summary.metrics.aht.value}
              change={summary.metrics.aht.change}
              icon="fas fa-clock"
              iconColor="bg-blue-100"
            />
            <KpiCard
              title="Occupancy"
              subtitle="Agent Utilization"
              value={summary.metrics.occupancy.value}
              change={summary.metrics.occupancy.change}
              icon="fas fa-percentage"
              iconColor="bg-green-100"
            />
            <KpiCard
              title="QA Score"
              subtitle="Quality Assurance"
              value={summary.metrics.qaScore.value}
              change={summary.metrics.qaScore.change}
              icon="fas fa-star"
              iconColor="bg-purple-100"
            />
            <KpiCard
              title="Cost/Contact"
              subtitle="Operational Cost"
              value={summary.metrics.costPerContact.value}
              change={summary.metrics.costPerContact.change}
              icon="fas fa-dollar-sign"
              iconColor="bg-orange-100"
            />
            <KpiCard
              title="Margin"
              subtitle="Profit Margin"
              value={summary.metrics.margin.value}
              change={summary.metrics.margin.change}
              icon="fas fa-chart-pie"
              iconColor="bg-teal-100"
            />
            <KpiCard
              title="CSAT"
              subtitle="Customer Satisfaction"
              value={summary.metrics.csat.value}
              change={summary.metrics.csat.change}
              icon="fas fa-heart"
              iconColor="bg-pink-100"
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <TrendChart data={chartData} selectedKpi={selectedKpi} />
            <SitePerformanceComponent sites={summary.sitePerformance} />
          </div>

          {/* Program Performance Table */}
          <ProgramTable />
        </div>
      </div>
      
      <AlertPanel />
    </div>
  );
}
