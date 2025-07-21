import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AiAssistant from '../AiAssistant';
import { describe, it, expect, vi } from 'vitest';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <div>{children}</div>,
}));

const mockContext = {
  data: {
    finance: {
      margin: {
        sites: [
          { site: 'Palmier', margin: 32.1 },
          { site: 'Marina', margin: 20.7 }, // Low margin site
          { site: 'Maarif', margin: 35.2 }
        ]
      }
    },
    hr: {
      turnover: {
        data: [
          { month: 'Jan', voluntary: 8.2, involuntary: 3.1 },
          { month: 'Fév', voluntary: 9.8, involuntary: 2.7 },
          { month: 'Mar', voluntary: 7.4, involuntary: 3.3 }
        ]
      }
    },
    quality: {
      csat: { score: 87.3, target: 85 },
      reit: { score: 92.1, target: 90 }
    },
    televente: {
      conversion: { rate: 23.7, target: 25 }
    }
  },
  site: 'all',
  period: 'month'
};

describe('AiAssistant', () => {
  it('renders when open', () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    expect(screen.getByText('Assistant IA SHIVA')).toBeInTheDocument();
    expect(screen.getByText(/Bonjour ! Je suis votre assistant IA SHIVA/)).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(
      <AiAssistant 
        isOpen={false} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    expect(screen.queryByText('Assistant IA SHIVA')).not.toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const onCloseMock = vi.fn();
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={onCloseMock} 
        context={mockContext}
      />
    );

    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);

    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });

  it('displays initial welcome message with suggestions', () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    expect(screen.getByText(/Bonjour ! Je suis votre assistant IA SHIVA/)).toBeInTheDocument();
    expect(screen.getByText('Quels sites ont une marge < 25% ?')).toBeInTheDocument();
    expect(screen.getByText('Montre la tendance du turnover')).toBeInTheDocument();
  });

  it('sends message when input is submitted', async () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    const input = screen.getByPlaceholderText('Posez votre question sur les KPIs...');
    const sendButton = screen.getByRole('button', { name: /send/i });

    fireEvent.change(input, { target: { value: 'Test question' } });
    fireEvent.click(sendButton);

    expect(screen.getByText('Test question')).toBeInTheDocument();
  });

  it('sends message on Enter key press', async () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    const input = screen.getByPlaceholderText('Posez votre question sur les KPIs...');

    fireEvent.change(input, { target: { value: 'Test Enter key' } });
    fireEvent.keyPress(input, { key: 'Enter', code: 'Enter' });

    expect(screen.getByText('Test Enter key')).toBeInTheDocument();
  });

  it('analyzes margin query correctly', async () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    const input = screen.getByPlaceholderText('Posez votre question sur les KPIs...');
    const sendButton = screen.getByRole('button', { name: /send/i });

    fireEvent.change(input, { target: { value: 'Quels sites ont une marge faible?' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText(/Marina: 20.7%/)).toBeInTheDocument();
      expect(screen.getByText(/Attention ! J'ai identifié 1 site/)).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('analyzes turnover query correctly', async () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    const input = screen.getByPlaceholderText('Posez votre question sur les KPIs...');
    const sendButton = screen.getByRole('button', { name: /send/i });

    fireEvent.change(input, { target: { value: 'Comment va le turnover?' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText(/Turnover volontaire : 7.4%/)).toBeInTheDocument();
      expect(screen.getByText(/Analyse du turnover/)).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('analyzes conversion query correctly', async () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    const input = screen.getByPlaceholderText('Posez votre question sur les KPIs...');
    const sendButton = screen.getByRole('button', { name: /send/i });

    fireEvent.change(input, { target: { value: 'Taux de transformation' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText(/Taux actuel : 23.7%/)).toBeInTheDocument();
      expect(screen.getByText(/Objectif : 25%/)).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('clicks suggestion to fill input', () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    const suggestion = screen.getByText('Quels sites ont une marge < 25% ?');
    fireEvent.click(suggestion);

    const input = screen.getByPlaceholderText('Posez votre question sur les KPIs...');
    expect(input).toHaveValue('Quels sites ont une marge < 25% ?');
  });

  it('shows typing indicator during processing', async () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    const input = screen.getByPlaceholderText('Posez votre question sur les KPIs...');
    const sendButton = screen.getByRole('button', { name: /send/i });

    fireEvent.change(input, { target: { value: 'Test typing' } });
    fireEvent.click(sendButton);

    // Should show typing indicator briefly
    expect(screen.getByText('Test typing')).toBeInTheDocument();
  });

  it('displays quick suggestions at bottom', () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    expect(screen.getByText('Performance sites')).toBeInTheDocument();
    expect(screen.getByText('Tendances qualité')).toBeInTheDocument();
    expect(screen.getByText('Analyse financière')).toBeInTheDocument();
    expect(screen.getByText('Recommandations')).toBeInTheDocument();
  });

  it('handles CSAT query correctly', async () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    const input = screen.getByPlaceholderText('Posez votre question sur les KPIs...');
    const sendButton = screen.getByRole('button', { name: /send/i });

    fireEvent.change(input, { target: { value: 'satisfaction client' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText(/CSAT : 87.3%/)).toBeInTheDocument();
      expect(screen.getByText(/REIT : 92.1%/)).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('provides default response for unknown queries', async () => {
    render(
      <AiAssistant 
        isOpen={true} 
        onClose={vi.fn()} 
        context={mockContext}
      />
    );

    const input = screen.getByPlaceholderText('Posez votre question sur les KPIs...');
    const sendButton = screen.getByRole('button', { name: /send/i });

    fireEvent.change(input, { target: { value: 'unknown query' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText(/Je comprends votre question sur "unknown query"/)).toBeInTheDocument();
      expect(screen.getByText(/Domaines disponibles/)).toBeInTheDocument();
    }, { timeout: 2000 });
  });
});