import type { Meta, StoryObj } from '@storybook/react';
import { WorkloadEfficiencyCard } from './WorkloadEfficiencyCard';

const meta: Meta<typeof WorkloadEfficiencyCard> = {
  title: 'KPI/WorkloadEfficiencyCard',
  component: WorkloadEfficiencyCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    data: {
      control: 'object',
    },
    seuilRentabilite: {
      control: 'number',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Cas 1 : Faible heures crédit + CA/h élevé (> 1 300 €)
export const PerformanceExcellente: Story = {
  args: {
    data: {
      heuresTravaillees: 1020,
      heuresCredit: 85, // 8.3% - faible
      caParHeure: 1350, // élevé
      period: 'Mois en cours',
    },
    seuilRentabilite: 1200,
  },
};

// Cas 2 : Crédit moyen + CA/h limite (~ 1 200 €)
export const PerformanceCorrect: Story = {
  args: {
    data: {
      heuresTravaillees: 1180,
      heuresCredit: 180, // 15.3% - modéré
      caParHeure: 1210, // limite
      period: 'Mois en cours',
    },
    seuilRentabilite: 1200,
  },
};

// Cas 3 : Crédit élevé (>25%) + CA/h faible (< 1 000 €)
export const PerformanceDegradee: Story = {
  args: {
    data: {
      heuresTravaillees: 950,
      heuresCredit: 285, // 30% - élevé
      caParHeure: 980, // faible
      period: 'Mois en cours',
    },
    seuilRentabilite: 1200,
  },
};

// Cas 4 : Situation mixte - bon CA mais crédit limite
export const SituationMixte: Story = {
  args: {
    data: {
      heuresTravaillees: 1100,
      heuresCredit: 220, // 20% - limite
      caParHeure: 1280, // bon
      period: 'Trimestre Q1',
    },
    seuilRentabilite: 1200,
  },
};

// Cas 5 : Très bonne performance générale
export const PerformanceOptimale: Story = {
  args: {
    data: {
      heuresTravaillees: 1250,
      heuresCredit: 95, // 7.6% - excellent
      caParHeure: 1420, // excellent
      period: 'Semestre S1',
    },
    seuilRentabilite: 1200,
  },
};