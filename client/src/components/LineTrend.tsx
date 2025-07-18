import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

interface DataPoint {
  date: string;
  kpiName: string;
  value: number;
  unit: string;
}

interface LineTrendProps {
  data: DataPoint[];
  xAxisKey?: string;
  yAxisKey?: string;
  lineKey?: string;
  colors?: string[];
  height?: number;
  showLegend?: boolean;
  formatTooltip?: (value: any, name: string, props: any) => [string, string];
}

const DEFAULT_COLORS = [
  "#3B82F6", // Blue
  "#EF4444", // Red  
  "#10B981", // Green
  "#F59E0B", // Yellow
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#14B8A6", // Teal
  "#F97316"  // Orange
];

export function LineTrend({ 
  data, 
  xAxisKey = "date",
  yAxisKey = "value", 
  lineKey = "kpiName",
  colors = DEFAULT_COLORS,
  height = 300,
  showLegend = true,
  formatTooltip
}: LineTrendProps) {
  // Transform data to recharts format
  const transformedData = data.reduce((acc, item) => {
    const dateKey = format(parseISO(item.date), 'dd/MM');
    const existing = acc.find(d => d.date === dateKey);
    
    if (existing) {
      existing[item.kpiName] = item.value;
    } else {
      acc.push({
        date: dateKey,
        fullDate: item.date,
        [item.kpiName]: item.value,
        unit: item.unit
      });
    }
    
    return acc;
  }, [] as any[]);

  // Get unique KPI names for lines
  const kpiNames = [...new Set(data.map(item => item.kpiName))];

  const defaultTooltipFormatter = (value: any, name: string, props: any) => {
    const unit = data.find(item => item.kpiName === name)?.unit || '';
    return [`${value} ${unit}`, name];
  };

  const customTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900 dark:text-gray-100 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {formatTooltip ? 
                formatTooltip(entry.value, entry.dataKey, entry)[0] :
                defaultTooltipFormatter(entry.value, entry.dataKey, entry)[0]
              }
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (!transformedData.length) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
        Aucune donnée disponible
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={transformedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid 
          strokeDasharray="3 3" 
          className="stroke-gray-200 dark:stroke-gray-700" 
        />
        <XAxis 
          dataKey={xAxisKey}
          className="text-gray-600 dark:text-gray-400"
          fontSize={12}
        />
        <YAxis 
          className="text-gray-600 dark:text-gray-400"
          fontSize={12}
        />
        <Tooltip content={customTooltip} />
        {showLegend && (
          <Legend 
            wrapperStyle={{ 
              paddingTop: '20px',
              fontSize: '12px'
            }}
          />
        )}
        {kpiNames.map((kpiName, index) => (
          <Line
            key={kpiName}
            type="monotone"
            dataKey={kpiName}
            stroke={colors[index % colors.length]}
            strokeWidth={2}
            dot={{ fill: colors[index % colors.length], strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: colors[index % colors.length], strokeWidth: 2 }}
            connectNulls={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}