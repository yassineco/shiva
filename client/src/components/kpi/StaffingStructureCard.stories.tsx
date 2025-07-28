import type { Meta, StoryObj } from '@storybook/react';
import { StaffingStructureCard } from './StaffingStructureCard';

const meta: Meta<typeof StaffingStructureCard> = {
  title: 'KPI/StaffingStructureCard',
  component: StaffingStructureCard,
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

// Cas 1 : Ratio optimal et stable
export const RatioOptimal: Story = {
  args: {
    data: {
      etpAgent: 142,
      etpEncadrement: 12,
      ratioEncadrementN1: 8.2, // Ratio légèrement amélioré
      period: 'Mois en cours',
    },
  },
};

// Cas 2 : Ratio acceptable avec légère hausse
export const RatioAcceptable: Story = {
  args: {
    data: {
      etpAgent: 156,
      etpEncadrement: 15,
      ratioEncadrementN1: 9.1, // Ratio en hausse
      period: 'Mois en cours',
    },
  },
};

// Cas 3 : Ratio élevé et en dégradation
export const RatioEleve: Story = {
  args: {
    data: {
      etpAgent: 98,
      etpEncadrement: 12,
      ratioEncadrementN1: 10.8, // Ratio en forte hausse
      period: 'Mois en cours',
    },
  },
};

// Cas 4 : Amélioration significative
export const AmeliorationSignificative: Story = {
  args: {
    data: {
      etpAgent: 180,
      etpEncadrement: 14,
      ratioEncadrementN1: 9.8, // Forte amélioration
      period: 'Après restructuration',
    },
  },
};

// Cas 5 : Structure stable
export const StructureStable: Story = {
  args: {
    data: {
      etpAgent: 125,
      etpEncadrement: 12,
      ratioEncadrementN1: 9.6, // Très légère variation
      period: 'Période stable',
    },
  },
};