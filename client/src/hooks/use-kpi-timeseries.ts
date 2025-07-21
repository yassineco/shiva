import { useQuery } from '@tanstack/react-query';

interface TimeseriesDataPoint {
  date: string;
  kpiName: string;
  value: number;
  unit: string;
}

interface UseKpiTimeseriesParams {
  category: "Finance" | "Production" | "RH" | "Qualite" | "Televente";
  site?: number;
  program?: number;
  interval?: "day" | "week" | "month";
  enabled?: boolean;
}

interface UseKpiTimeseriesOptions {
  enabled?: boolean;
  refetchInterval?: number;
  staleTime?: number;
}

export function useKpiTimeseries(
  params: UseKpiTimeseriesParams,
  options: UseKpiTimeseriesOptions = {}
) {
  const { category, site, program, interval = "day", enabled = true } = params;
  const { refetchInterval, staleTime = 5 * 60 * 1000 } = options; // 5 minutes default stale time

  // Build query parameters
  const searchParams = new URLSearchParams({
    category,
    interval,
  });

  if (site !== undefined) {
    searchParams.append('site', site.toString());
  }

  if (program !== undefined) {
    searchParams.append('program', program.toString());
  }

  const queryKey = ['/api/kpi/timeseries', category, site, program, interval];

  return useQuery<TimeseriesDataPoint[], Error>({
    queryKey,
    enabled: enabled && !!category,
    staleTime,
    refetchInterval,
    queryFn: async (): Promise<TimeseriesDataPoint[]> => {
      const response = await fetch(`/api/kpi/timeseries?${searchParams.toString()}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to fetch timeseries data' }));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Validate data structure
      if (!Array.isArray(data)) {
        throw new Error('Invalid data format: expected array');
      }

      // Validate each data point
      return data.map((item, index) => {
        if (!item.date || !item.kpiName || (item.value === null || item.value === undefined) || !item.unit) {
          console.error(`Invalid data point at index ${index}:`, item);
          throw new Error(`Invalid data point at index ${index}: missing required fields`);
        }
        
        // Convert value to number if it's a string
        const numericValue = typeof item.value === 'string' ? parseFloat(item.value) : item.value;
        
        if (isNaN(numericValue)) {
          console.error(`Invalid numeric value at index ${index}:`, item.value);
          throw new Error(`Invalid data point at index ${index}: value is not numeric`);
        }
        
        return {
          date: item.date,
          kpiName: item.kpiName,
          value: numericValue,
          unit: item.unit
        };
      });
    },
  });
}

// Hook variant for multiple categories
export function useMultipleKpiTimeseries(
  categoriesParams: UseKpiTimeseriesParams[],
  options: UseKpiTimeseriesOptions = {}
) {
  const queries = categoriesParams.map(params => 
    useKpiTimeseries(params, options)
  );

  return {
    queries,
    data: queries.map(query => query.data).filter(Boolean).flat(),
    isLoading: queries.some(query => query.isLoading),
    isError: queries.some(query => query.isError),
    errors: queries.map(query => query.error).filter(Boolean),
    refetch: () => Promise.all(queries.map(query => query.refetch()))
  };
}

// Utility function to group timeseries data by KPI
export function groupTimeseriesByKpi(data: TimeseriesDataPoint[]) {
  return data.reduce((acc, item) => {
    if (!acc[item.kpiName]) {
      acc[item.kpiName] = [];
    }
    acc[item.kpiName].push(item);
    return acc;
  }, {} as Record<string, TimeseriesDataPoint[]>);
}

// Utility function to get latest values from timeseries
export function getLatestValues(data: TimeseriesDataPoint[]) {
  const grouped = groupTimeseriesByKpi(data);
  return Object.entries(grouped).map(([kpiName, values]) => {
    const latest = values.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    return {
      kpiName,
      value: latest.value,
      unit: latest.unit,
      date: latest.date
    };
  });
}