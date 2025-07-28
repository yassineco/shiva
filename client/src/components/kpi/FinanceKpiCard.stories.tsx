import type { Meta, StoryObj } from '@storybook/react';
import { FinanceKpiCard } from './FinanceKpiCard';

const meta: Meta<typeof FinanceKpiCard> = {
  title: 'KPI/FinanceKpiCard',
  component: FinanceKpiCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    data: {
      control: 'object',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Exemple avec performance excellente (>100%)
export const ExcellentPerformance: Story = {
  args: {
    data: {
      title: 'Performance Financière - Maroc',
      budget: 4370000, // 4.37M€
      chiffreAffaires: 4500000, // 4.5M€ (103%)
      currency: 'EUR',
      period: 'Janvier 2025',
    },
  },
};

// Exemple avec performance satisfaisante (85-99%)
export const SatisfactoryPerformance: Story = {
  args: {
    data: {
      title: 'Performance Financière - Site Palmier',
      budget: 1200000, // 1.2M€
      chiffreAffaires: 1100000, // 1.1M€ (91.7%)
      currency: 'EUR',
      period: 'Mois en cours',
    },
  },
};

// Exemple avec sous-performance (<85%)
export const UnderPerformance: Story = {
  args: {
    data: {
      title: 'Performance Financière - Site Atlas',
      budget: 800000, // 800K€
      chiffreAffaires: 650000, // 650K€ (81.25%)
      currency: 'EUR',
      period: 'Trimestre Q1',
    },
  },
};

// Exemple avec montants en MAD
export const MADCurrency: Story = {
  args: {
    data: {
      title: 'Performance Financière - BU Médina',
      budget: 45000000, // 45M MAD
      chiffreAffaires: 42300000, // 42.3M MAD (94%)
      currency: 'MAD',
      period: 'YTD 2025',
    },
  },
};

// Exemple avec petits montants
export const SmallAmounts: Story = {
  args: {
    data: {
      title: 'Performance Équipe Alpha',
      budget: 125000, // 125K€
      chiffreAffaires: 132000, // 132K€ (105.6%)
      currency: 'EUR',
      period: 'Semaine 3',
    },
  },
};

// Exemple avec dépassement important
export const SignificantOverperformance: Story = {
  args: {
    data: {
      title: 'Performance Exceptionnelle',
      budget: 2000000, // 2M€
      chiffreAffaires: 2450000, // 2.45M€ (122.5%)
      currency: 'EUR',
      period: 'Mois record',
    },
  },
};