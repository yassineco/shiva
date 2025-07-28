import type { Meta, StoryObj } from '@storybook/react';
import { SupportEfficiencyCard } from './SupportEfficiencyCard';

const meta: Meta<typeof SupportEfficiencyCard> = {
  title: 'KPI/SupportEfficiencyCard',
  component: SupportEfficiencyCard,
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

// Cas 1 : Faible ASS/SUP/IMP - Situation optimale
export const FaibleAssSup: Story = {
  args: {
    data: {
      heuresAssistance: 65,
      heuresSupport: 35,
      heuresImproductives: 15,
      heuresTotales: 2200,
      caParHeure: 1350,
      etpEncadrementBase: 12,
      etpAgentTotal: 145,
      ratioEncadrementSansAss: 8.3,
      period: 'Mois optimal',
    },
  },
};

// Cas 2 : Moyen - Situation acceptable mais à surveiller
export const MoyenAssSup: Story = {
  args: {
    data: {
      heuresAssistance: 150,
      heuresSupport: 95,
      heuresImproductives: 45,
      heuresTotales: 2200,
      caParHeure: 1280,
      etpEncadrementBase: 14,
      etpAgentTotal: 152,
      ratioEncadrementSansAss: 9.2,
      period: 'Mois moyen',
    },
  },
};

// Cas 3 : Élevé - Situation critique avec chute productivité
export const EleveAssSup: Story = {
  args: {
    data: {
      heuresAssistance: 280,
      heuresSupport: 180,
      heuresImproductives: 140,
      heuresTotales: 2650,
      caParHeure: 1050, // Chute importante de productivité
      etpEncadrementBase: 15,
      etpAgentTotal: 165,
      ratioEncadrementSansAss: 9.1,
      period: 'Mois critique',
    },
  },
};

// Cas 4 : Pic d'assistance - Situation temporaire
export const PicAssistance: Story = {
  args: {
    data: {
      heuresAssistance: 320,
      heuresSupport: 120,
      heuresImproductives: 80,
      heuresTotales: 2400,
      caParHeure: 1200,
      etpEncadrementBase: 13,
      etpAgentTotal: 158,
      ratioEncadrementSansAss: 8.2,
      period: 'Pic activité',
    },
  },
};

// Cas 5 : Incidents IT majeurs - Forte improductivité
export const IncidentsIT: Story = {
  args: {
    data: {
      heuresAssistance: 85,
      heuresSupport: 65,
      heuresImproductives: 280, // Pannes système importantes
      heuresTotales: 2100,
      caParHeure: 980, // Impact fort sur la productivité
      etpEncadrementBase: 12,
      etpAgentTotal: 140,
      ratioEncadrementSansAss: 8.6,
      period: 'Incidents système',
    },
  },
};