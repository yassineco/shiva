import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "../components/layout/header";
import { AlertPanel } from "../components/layout/alert-panel";
import { TrendChart } from "../components/dashboard/trend-chart";
import { ProgramTable } from "../components/dashboard/program-table";
import { Site, KpiData, ChartDataPoint } from "../types";

export default function SiteDetails() {
  const [selectedSite, setSelectedSite] = useState<number | undefined>();
  
  const { data: sites = [] } = useQuery<Site[]>({
    queryKey: ["/api/sites"],
  });

  const { data: kpiData = [] } = useQuery<KpiData[]>({
    queryKey: ["/api/kpi", selectedSite ? `?site=${selectedSite}` : ""],
  });

  // Transform KPI data for chart
  const groupedData = kpiData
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

  const selectedSiteName = sites.find(site => site.id === selectedSite)?.name || "All Sites";

  const headerActions = (
    <select 
      className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
      value={selectedSite || ""}
      onChange={(e) => setSelectedSite(e.target.value ? parseInt(e.target.value) : undefined)}
    >
      <option value="">All Sites</option>
      {sites.map((site) => (
        <option key={site.id} value={site.id}>
          {site.name}
        </option>
      ))}
    </select>
  );

  return (
    <div className="flex">
      <div className="flex-1 mr-80">
        <Header
          title={`Site Details - ${selectedSiteName}`}
          subtitle="Detailed KPI analysis and program performance by site"
          actions={headerActions}
        />
        
        <div className="p-6">
          {/* Site Overview Cards */}
          {selectedSite && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-building text-blue-600 text-xl"></i>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900">{selectedSiteName}</h3>
                    <p className="text-sm text-gray-600">Operational Site</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-users text-green-600 text-xl"></i>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900">Active Programs</h3>
                    <p className="text-sm text-gray-600">6 Programs Running</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-clock text-purple-600 text-xl"></i>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900">24/7</h3>
                    <p className="text-sm text-gray-600">Operating Hours</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Charts Section */}
          <div className="grid grid-cols-1 gap-6 mb-8">
            <TrendChart data={chartData} selectedKpi="All KPIs" />
          </div>

          {/* Program Performance Table */}
          <ProgramTable selectedSite={selectedSite} />
        </div>
      </div>
      
      <AlertPanel />
    </div>
  );
}
