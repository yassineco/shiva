import { useQuery } from "@tanstack/react-query";
import { KpiData, Site, Program } from "../../types";

interface ProgramTableProps {
  selectedSite?: number;
}

export function ProgramTable({ selectedSite }: ProgramTableProps) {
  const { data: kpiData = [] } = useQuery<KpiData[]>({
    queryKey: ["/api/kpi", selectedSite ? `?site=${selectedSite}` : ""],
  });

  const { data: sites = [] } = useQuery<Site[]>({
    queryKey: ["/api/sites"],
  });

  const { data: programs = [] } = useQuery<Program[]>({
    queryKey: ["/api/programs"],
  });

  // Group KPI data by site and program, taking the latest entry for each
  const latestKpiData = kpiData.reduce((acc, kpi) => {
    const key = `${kpi.siteId}-${kpi.programId}`;
    if (!acc[key] || new Date(kpi.date) > new Date(acc[key].date)) {
      acc[key] = kpi;
    }
    return acc;
  }, {} as Record<string, KpiData>);

  const tableData = Object.values(latestKpiData).map((kpi) => {
    const site = sites.find(s => s.id === kpi.siteId);
    const program = programs.find(p => p.id === kpi.programId);
    
    // Determine status based on thresholds
    const ahtSeconds = parseFloat(kpi.aht || '0');
    const occupancy = parseFloat(kpi.occupancy || '0');
    const qaScore = parseFloat(kpi.qaScore || '0');
    
    let status = 'optimal';
    if (ahtSeconds > 300 || occupancy < 80 || qaScore < 90) {
      status = 'alert';
    } else if (ahtSeconds > 270 || occupancy < 85 || qaScore < 92) {
      status = 'warning';
    }

    return {
      ...kpi,
      site,
      program,
      status,
      ahtFormatted: `${Math.floor(ahtSeconds / 60)}:${String(Math.floor(ahtSeconds % 60)).padStart(2, '0')}`,
    };
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'optimal':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Optimal
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            Warning
          </span>
        );
      case 'alert':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            Alert
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Unknown
          </span>
        );
    }
  };

  const getProgramIcon = (programName: string) => {
    if (programName.includes('Service')) return 'fas fa-headset';
    if (programName.includes('Technical')) return 'fas fa-tools';
    if (programName.includes('Sales')) return 'fas fa-shopping-cart';
    if (programName.includes('Care')) return 'fas fa-heart';
    if (programName.includes('Office')) return 'fas fa-building';
    if (programName.includes('Quality')) return 'fas fa-star';
    return 'fas fa-circle';
  };

  const getProgramIconColor = (programName: string) => {
    if (programName.includes('Service')) return 'bg-blue-100 text-blue-600';
    if (programName.includes('Technical')) return 'bg-purple-100 text-purple-600';
    if (programName.includes('Sales')) return 'bg-green-100 text-green-600';
    if (programName.includes('Care')) return 'bg-pink-100 text-pink-600';
    if (programName.includes('Office')) return 'bg-orange-100 text-orange-600';
    if (programName.includes('Quality')) return 'bg-yellow-100 text-yellow-600';
    return 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Program Performance</h3>
        <div className="flex items-center space-x-4">
          <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
            <option value="">All Sites</option>
            {sites.map((site) => (
              <option key={site.id} value={site.id}>
                {site.name}
              </option>
            ))}
          </select>
          <button className="text-primary hover:text-primary/80 text-sm font-medium">
            <i className="fas fa-download mr-2"></i>Export
          </button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Program</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Site</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">AHT</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Occupancy</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">QA Score</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Cost/Contact</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {tableData.map((row) => (
              <tr key={`${row.siteId}-${row.programId}`} className="hover:bg-gray-50">
                <td className="py-3 px-4">
                  <div className="flex items-center">
                    <div className={`w-8 h-8 ${getProgramIconColor(row.program?.name || '')} rounded-lg flex items-center justify-center mr-3`}>
                      <i className={`${getProgramIcon(row.program?.name || '')} text-sm`}></i>
                    </div>
                    <span className="font-medium text-gray-900">{row.program?.name}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-gray-600">{row.site?.name}</td>
                <td className={`py-3 px-4 ${row.status === 'alert' ? 'text-warning' : 'text-gray-900'}`}>
                  {row.ahtFormatted}
                </td>
                <td className="py-3 px-4 text-gray-900">{parseFloat(row.occupancy || '0').toFixed(1)}%</td>
                <td className="py-3 px-4 text-gray-900">{parseFloat(row.qaScore || '0').toFixed(1)}%</td>
                <td className="py-3 px-4 text-gray-900">${parseFloat(row.costPerContact || '0').toFixed(2)}</td>
                <td className="py-3 px-4">
                  {getStatusBadge(row.status)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
