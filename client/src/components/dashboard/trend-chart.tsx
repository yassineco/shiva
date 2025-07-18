import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartDataPoint } from '../../types';

interface TrendChartProps {
  data: ChartDataPoint[];
  selectedKpi: string;
}

export function TrendChart({ data, selectedKpi }: TrendChartProps) {
  const kpiConfig = {
    'All KPIs': [
      { key: 'aht', stroke: '#3B82F6', name: 'AHT (seconds)' },
      { key: 'occupancy', stroke: '#10B981', name: 'Occupancy (%)' },
      { key: 'qaScore', stroke: '#8B5CF6', name: 'QA Score (%)' },
    ],
    'AHT': [{ key: 'aht', stroke: '#3B82F6', name: 'AHT (seconds)' }],
    'Occupancy': [{ key: 'occupancy', stroke: '#10B981', name: 'Occupancy (%)' }],
    'QA Score': [{ key: 'qaScore', stroke: '#8B5CF6', name: 'QA Score (%)' }],
  };

  const lines = kpiConfig[selectedKpi as keyof typeof kpiConfig] || kpiConfig['All KPIs'];

  const formatTooltipValue = (value: number, name: string) => {
    if (name.includes('AHT')) {
      const minutes = Math.floor(value / 60);
      const seconds = Math.floor(value % 60);
      return [`${minutes}:${seconds.toString().padStart(2, '0')}`, name];
    }
    if (name.includes('%')) {
      return [`${value.toFixed(1)}%`, name];
    }
    return [value.toFixed(2), name];
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">KPI Trends (30 Days)</h3>
        <select 
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          value={selectedKpi}
          onChange={(e) => {
            // This would be handled by parent component
            console.log('Selected KPI:', e.target.value);
          }}
        >
          <option value="All KPIs">All KPIs</option>
          <option value="AHT">AHT</option>
          <option value="Occupancy">Occupancy</option>
          <option value="QA Score">QA Score</option>
        </select>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              stroke="#6b7280"
              fontSize={12}
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            />
            <YAxis stroke="#6b7280" fontSize={12} />
            <Tooltip 
              formatter={formatTooltipValue}
              labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
            />
            <Legend />
            {lines.map((line) => (
              <Line
                key={line.key}
                type="monotone"
                dataKey={line.key}
                stroke={line.stroke}
                strokeWidth={2}
                dot={{ fill: line.stroke, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: line.stroke, strokeWidth: 2, fill: 'white' }}
                name={line.name}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
