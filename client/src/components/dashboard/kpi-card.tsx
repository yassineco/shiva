interface KpiCardProps {
  title: string;
  subtitle: string;
  value: string;
  change: string;
  icon: string;
  iconColor: string;
}

export function KpiCard({ title, subtitle, value, change, icon, iconColor }: KpiCardProps) {
  const isPositive = change.startsWith('+');
  const isNegative = change.startsWith('-');
  
  // Determine if positive change is good based on KPI type
  const isGoodChange = (title: string, change: string) => {
    const positiveGoodKpis = ['QA Score', 'Margin', 'CSAT', 'Occupancy'];
    const negativeGoodKpis = ['AHT', 'Cost/Contact'];
    
    if (positiveGoodKpis.some(kpi => title.includes(kpi))) {
      return isPositive;
    }
    if (negativeGoodKpis.some(kpi => title.includes(kpi))) {
      return isNegative;
    }
    return isPositive;
  };

  const goodChange = isGoodChange(title, change);
  const changeColor = goodChange ? 'text-success' : 'text-error';
  const changeIcon = goodChange ? 'fas fa-arrow-up' : 'fas fa-arrow-down';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <div className={`w-10 h-10 ${iconColor} rounded-lg flex items-center justify-center`}>
            <i className={`${icon} text-white`}></i>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-xs text-gray-400">{subtitle}</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <div className="flex items-center mt-1">
            <i className={`${changeIcon} ${changeColor} text-xs mr-1`}></i>
            <span className={`text-sm ${changeColor} font-medium`}>{change}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
