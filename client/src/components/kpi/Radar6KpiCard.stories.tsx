import type { Meta, StoryObj } from '@storybook/react';
import { Radar6KpiCard } from './Radar6KpiCard';

const meta: Meta<typeof Radar6KpiCard> = {
  title: 'KPI/Radar6KpiCard',
  component: Radar6KpiCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    className: {
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Story avec les données fournies dans la spécification
export const Default: Story = {
  args: {
    data: {
      completudeBudget: 93.8,
      cmRealise: 30.2,
      caParHeure: 1400, // 116.7% normalisé
      tauxAbsence: 2.5,
      tauxProductivite: 92,
      assSupImp: 25.5,
      period: 'Décembre 2024'
    },
  },
};

// Story avec performance excellente
export const ExcellentPerformance: Story = {
  args: {
    data: {
      completudeBudget: 105.2,
      cmRealise: 32.1,
      caParHeure: 1450,
      tauxAbsence: 1.8,
      tauxProductivite: 95.5,
      assSupImp: 12.3,
      period: 'Janvier 2025'
    },
  },
};

// Story avec performance à améliorer
export const PerformanceToImprove: Story = {
  args: {
    data: {
      completudeBudget: 78.5,
      cmRealise: 24.8,
      caParHeure: 1050,
      tauxAbsence: 8.2,
      tauxProductivite: 76.3,
      assSupImp: 32.1,
      period: 'Mois en cours'
    },
  },
};

// Story avec performance critique
export const CriticalPerformance: Story = {
  args: {
    data: {
      completudeBudget: 65.2,
      cmRealise: 21.5,
      caParHeure: 950,
      tauxAbsence: 12.5,
      tauxProductivite: 68.7,
      assSupImp: 38.9,
      period: 'Période de crise'
    },
  },
};

// Story avec données équilibrées
export const BalancedPerformance: Story = {
  args: {
    data: {
      completudeBudget: 88.9,
      cmRealise: 27.6,
      caParHeure: 1250,
      tauxAbsence: 4.8,
      tauxProductivite: 85.2,
      assSupImp: 19.8,
      period: 'Performance stable'
    },
  },
};