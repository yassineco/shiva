import type { Meta, StoryObj } from '@storybook/react';
import { ContribMarginCard } from './ContribMarginCard';

const meta: Meta<typeof ContribMarginCard> = {
  title: 'KPI/ContribMarginCard',
  component: ContribMarginCard,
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

// Cas 1 : Marge dégradée (Budget 32.5% / Réalisé 30.0%)
export const MarginDegradee: Story = {
  args: {
    data: {
      budgeted: 32.5,
      realized: 30.0,
      period: 'Mois en cours',
    },
  },
};

// Cas 2 : Marge supérieure (Budget 28% / Réalisé 33.2%)
export const MarginSuperieure: Story = {
  args: {
    data: {
      budgeted: 28.0,
      realized: 33.2,
      period: 'Mois en cours',
    },
  },
};

// Cas 3 : Marge proche de la cible
export const MarginProcheCible: Story = {
  args: {
    data: {
      budgeted: 30.0,
      realized: 30.3,
      period: 'Trimestre Q1',
    },
  },
};

// Cas 4 : Marge exceptionnelle
export const MarginExceptionnelle: Story = {
  args: {
    data: {
      budgeted: 25.0,
      realized: 28.5,
      period: 'Semestre S1',
    },
  },
};

// Cas 5 : Marge fortement dégradée
export const MarginFortementDegradee: Story = {
  args: {
    data: {
      budgeted: 35.0,
      realized: 31.8,
      period: 'Année 2024',
    },
  },
};