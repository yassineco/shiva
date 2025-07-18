import { SitePerformance } from '../../types';

interface SitePerformanceProps {
  sites: SitePerformance[];
}

export function SitePerformanceComponent({ sites }: SitePerformanceProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimal':
        return 'text-success';
      case 'warning':
        return 'text-warning';
      case 'alert':
        return 'text-error';
      default:
        return 'text-gray-600';
    }
  };

  const getSiteColor = (index: number) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500'];
    return colors[index % colors.length];
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Site Performance</h3>
        <div className="flex space-x-2">
          <button className="px-3 py-1 text-xs bg-primary text-white rounded-lg">Today</button>
          <button className="px-3 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded-lg">Week</button>
          <button className="px-3 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded-lg">Month</button>
        </div>
      </div>
      
      <div className="space-y-4">
        {sites.map((site, index) => (
          <div key={site.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center">
                <div className={`w-3 h-3 ${getSiteColor(index)} rounded-full mr-3`}></div>
                <h4 className="font-semibold text-gray-900">{site.name}</h4>
              </div>
              <span className={`text-sm font-medium ${getStatusColor(site.status)} capitalize`}>
                {site.status}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-gray-500">AHT</p>
                <p className={`text-sm font-semibold ${site.status === 'alert' && site.aht ? 'text-warning' : ''}`}>
                  {site.aht}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Occupancy</p>
                <p className="text-sm font-semibold">{site.occupancy}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">QA Score</p>
                <p className="text-sm font-semibold">{site.qaScore}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
