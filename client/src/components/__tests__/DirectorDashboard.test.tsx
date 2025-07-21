import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DirectorDashboard from '../pages/director-dashboard';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock Recharts components
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  AreaChart: ({ children }: any) => <div data-testid="area-chart">{children}</div>,
  Area: () => <div data-testid="area" />,
  BarChart: ({ children }: any) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => <div data-testid="bar" />,
  LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div data-testid="line" />,
  RadarChart: ({ children }: any) => <div data-testid="radar-chart">{children}</div>,
  Radar: () => <div data-testid="radar" />,
  PieChart: ({ children }: any) => <div data-testid="pie-chart">{children}</div>,
  Pie: () => <div data-testid="pie" />,
  ScatterChart: ({ children }: any) => <div data-testid="scatter-chart">{children}</div>,
  Scatter: () => <div data-testid="scatter" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
  Cell: () => <div data-testid="cell" />,
  PolarGrid: () => <div data-testid="polar-grid" />,
  PolarAngleAxis: () => <div data-testid="polar-angle-axis" />,
  PolarRadiusAxis: () => <div data-testid="polar-radius-axis" />,
}));

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    section: ({ children, ...props }: any) => <section {...props}>{children}</section>,
  },
  AnimatePresence: ({ children }: any) => <div>{children}</div>,
}));

// Mock AiAssistant component
vi.mock('../components/AiAssistant', () => ({
  default: ({ isOpen, onClose }: any) => 
    isOpen ? (
      <div data-testid="ai-assistant">
        <button onClick={onClose} data-testid="close-ai">Close AI</button>
      </div>
    ) : null
}));

const mockData = {
  finance: {
    revenue: {
      current: 2850000,
      forecast: 2700000,
      trend: [
        { month: 'Jan', actual: 2400000, forecast: 2500000 },
        { month: 'Fév', actual: 2650000, forecast: 2600000 },
        { month: 'Mar', actual: 2850000, forecast: 2700000 }
      ]
    },
    completion: { rate: 85.4, target: 90 },
    margin: {
      sites: [
        { site: 'Palmier', margin: 32.1 },
        { site: 'Marina', margin: 28.7 },
        { site: 'Maarif', margin: 35.2 }
      ]
    },
    staffing: {
      ratio: 1.12,
      availability: 78.3,
      productionLoss: 12.4
    }
  },
  hr: {
    turnover: {
      data: [
        { month: 'Jan', voluntary: 8.2, involuntary: 3.1 },
        { month: 'Fév', voluntary: 9.8, involuntary: 2.7 },
        { month: 'Mar', voluntary: 7.4, involuntary: 3.3 }
      ]
    },
    absenteeism: {
      rate: 6.8,
      trend: [
        { week: 'S1', rate: 7.2 },
        { week: 'S2', rate: 6.5 },
        { week: 'S3', rate: 6.8 },
        { week: 'S4', rate: 6.4 }
      ]
    }
  },
  quality: {
    csat: { score: 87.3, target: 85 },
    reit: { score: 92.1, target: 90 },
    benchmark: [
      { period: 'M-2', csat: 85.2, reit: 89.8 },
      { period: 'M-1', csat: 86.1, reit: 91.2 },
      { period: 'M', csat: 87.3, reit: 92.1 }
    ],
    bonusMalus: [
      { activity: 'Support Tech', score: 95, bonus: 150 },
      { activity: 'Vente', score: 88, bonus: 80 },
      { activity: 'Relation Client', score: 92, bonus: 120 }
    ]
  },
  televente: {
    caByActivity: [
      { activity: 'Outbound', ca: 450000 },
      { activity: 'Inbound', ca: 280000 },
      { activity: 'Cross-sell', ca: 320000 }
    ],
    leadRoi: {
      spending: [
        { month: 'Jan', leads: 45000, ca: 380000 },
        { month: 'Fév', leads: 52000, ca: 420000 },
        { month: 'Mar', leads: 48000, ca: 450000 }
      ]
    },
    conversion: { rate: 23.7, target: 25 }
  },
  copc: {
    radar: [
      { dimension: 'Leadership', score: 85 },
      { dimension: 'Planning', score: 78 },
      { dimension: 'Management', score: 82 },
      { dimension: 'People', score: 89 },
      { dimension: 'Process', score: 76 },
      { dimension: 'Technology', score: 88 },
      { dimension: 'Environment', score: 84 },
      { dimension: 'Continuous Improvement', score: 79 }
    ],
    compliance: { level: 'Conformite', color: '#10B981' }
  }
};

describe('DirectorDashboard', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false }
      }
    });

    // Mock the API query
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => mockData,
    } as Response);
  });

  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>
    );
  };

  it('renders dashboard title and controls', async () => {
    renderWithProviders(<DirectorDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Dashboard Directeur')).toBeInTheDocument();
      expect(screen.getByText('Vue d\'ensemble opérationnelle complète - Tous sites et activités')).toBeInTheDocument();
    });

    // Check for filter controls
    expect(screen.getByDisplayValue('Tous les sites')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Ce mois')).toBeInTheDocument();
    expect(screen.getByText('Assistant IA')).toBeInTheDocument();
  });

  it('displays all KPI sections', async () => {
    renderWithProviders(<DirectorDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Finance')).toBeInTheDocument();
      expect(screen.getByText('Ressources Humaines')).toBeInTheDocument();
      expect(screen.getByText('Qualité')).toBeInTheDocument();
      expect(screen.getByText('Télévente')).toBeInTheDocument();
      expect(screen.getByText('COPC CX V7')).toBeInTheDocument();
    });
  });

  it('displays finance KPIs correctly', async () => {
    renderWithProviders(<DirectorDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Chiffre d\'affaires vs Forecast')).toBeInTheDocument();
      expect(screen.getByText('Taux de Complétude')).toBeInTheDocument();
      expect(screen.getByText('Marge par Site')).toBeInTheDocument();
      expect(screen.getByText('2.85M€')).toBeInTheDocument(); // Current revenue
      expect(screen.getByText('85.4%')).toBeInTheDocument(); // Completion rate
    });
  });

  it('displays HR KPIs correctly', async () => {
    renderWithProviders(<DirectorDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Turnover 12 mois')).toBeInTheDocument();
      expect(screen.getByText('Taux d\'Absentéisme')).toBeInTheDocument();
      expect(screen.getByText('6.8%')).toBeInTheDocument(); // Absenteeism rate
    });
  });

  it('displays quality KPIs correctly', async () => {
    renderWithProviders(<DirectorDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('CSAT & REIT')).toBeInTheDocument();
      expect(screen.getByText('Benchmark 3 mois')).toBeInTheDocument();
      expect(screen.getByText('Bonus par Activité')).toBeInTheDocument();
      expect(screen.getByText('87.3%')).toBeInTheDocument(); // CSAT score
      expect(screen.getByText('92.1%')).toBeInTheDocument(); // REIT score
    });
  });

  it('displays televente KPIs correctly', async () => {
    renderWithProviders(<DirectorDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('CA par Activité')).toBeInTheDocument();
      expect(screen.getByText('Dépense Lead vs CA')).toBeInTheDocument();
      expect(screen.getByText('Taux de Transformation')).toBeInTheDocument();
      expect(screen.getByText('23.7%')).toBeInTheDocument(); // Conversion rate
    });
  });

  it('displays COPC section correctly', async () => {
    renderWithProviders(<DirectorDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Radar COPC 8 Dimensions')).toBeInTheDocument();
      expect(screen.getByText('Niveau de Conformité')).toBeInTheDocument();
      expect(screen.getByText('Conformite')).toBeInTheDocument();
    });
  });

  it('opens and closes AI assistant', async () => {
    renderWithProviders(<DirectorDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Assistant IA')).toBeInTheDocument();
    });

    // Open AI assistant
    fireEvent.click(screen.getByText('Assistant IA'));
    await waitFor(() => {
      expect(screen.getByTestId('ai-assistant')).toBeInTheDocument();
    });

    // Close AI assistant
    fireEvent.click(screen.getByTestId('close-ai'));
    await waitFor(() => {
      expect(screen.queryByTestId('ai-assistant')).not.toBeInTheDocument();
    });
  });

  it('handles filter changes', async () => {
    renderWithProviders(<DirectorDashboard />);
    
    await waitFor(() => {
      expect(screen.getByDisplayValue('Tous les sites')).toBeInTheDocument();
    });

    // Test site filter change
    const siteSelect = screen.getByDisplayValue('Tous les sites');
    fireEvent.click(siteSelect);
    
    // Test period filter change
    const periodSelect = screen.getByDisplayValue('Ce mois');
    fireEvent.click(periodSelect);
  });

  it('displays charts and visualizations', async () => {
    renderWithProviders(<DirectorDashboard />);
    
    await waitFor(() => {
      // Check for various chart types
      expect(screen.getAllByTestId('responsive-container')).toHaveLength.greaterThan(0);
      expect(screen.getAllByTestId('area-chart')).toHaveLength.greaterThan(0);
      expect(screen.getAllByTestId('bar-chart')).toHaveLength.greaterThan(0);
      expect(screen.getAllByTestId('line-chart')).toHaveLength.greaterThan(0);
      expect(screen.getAllByTestId('pie-chart')).toHaveLength.greaterThan(0);
      expect(screen.getAllByTestId('radar-chart')).toHaveLength.greaterThan(0);
    });
  });

  it('shows loading state initially', () => {
    // Mock loading state
    queryClient.setQueryData(['director-kpis', 'all', 'month'], undefined);
    
    renderWithProviders(<DirectorDashboard />);
    
    expect(screen.getByRole('status')).toBeInTheDocument(); // Loading spinner
  });

  it('handles error state', async () => {
    // Mock error
    queryClient.setQueryData(['director-kpis', 'all', 'month'], undefined);
    vi.mocked(fetch).mockRejectedValue(new Error('API Error'));
    
    renderWithProviders(<DirectorDashboard />);
    
    // The component should handle errors gracefully
    await waitFor(() => {
      expect(screen.getByText('Dashboard Directeur')).toBeInTheDocument();
    });
  });
});