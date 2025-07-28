import type { Meta, StoryObj } from '@storybook/react';
import { FlashVsPnlDeltaCard } from './FlashVsPnlDeltaCard';

const meta: Meta<typeof FlashVsPnlDeltaCard> = {
  title: 'KPI/FlashVsPnlDeltaCard',
  component: FlashVsPnlDeltaCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    data: {
      description: 'Données de comparaison Flash vs PNL',
    },
    className: {
      description: 'Classes CSS supplémentaires',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Cas 1: Écart critique (Flash surestime)
export const EcartCritique: Story = {
  args: {
    data: {
      period: "Juillet 2025",
      flashAmount: 412000,
      pnlAmount: 395000,
      periodType: 'monthly'
    },
  },
  parameters: {
    docs: {
      description: {
        story: 'Exemple d\'écart critique où le Flash surestime le PNL de 4.3% (🔴)',
      },
    },
  },
};

// Cas 2: Écart excellent (très faible)
export const EcartExcellent: Story = {
  args: {
    data: {
      period: "Semaine 30",
      flashAmount: 440000,
      pnlAmount: 442000,
      periodType: 'weekly'
    },
  },
  parameters: {
    docs: {
      description: {
        story: 'Exemple d\'écart excellent avec une très bonne précision de 0.5% (🟢)',
      },
    },
  },
};

// Cas 3: Écart modéré (Flash sous-estime)
export const EcartModere: Story = {
  args: {
    data: {
      period: "Août 2025",
      flashAmount: 380000,
      pnlAmount: 395000,
      periodType: 'monthly'
    },
  },
  parameters: {
    docs: {
      description: {
        story: 'Exemple d\'écart modéré où le Flash sous-estime le PNL de 3.9% (🟡)',
      },
    },
  },
};

// Cas 4: Prévision parfaite
export const PrevisionParfaite: Story = {
  args: {
    data: {
      period: "Semaine 29",
      flashAmount: 105000,
      pnlAmount: 105000,
      periodType: 'weekly'
    },
  },
  parameters: {
    docs: {
      description: {
        story: 'Cas rare de prévision parfaite avec 0% d\'écart',
      },
    },
  },
};

// Cas 5: Gros montants (millions)
export const GrosMontants: Story = {
  args: {
    data: {
      period: "Trimestre Q3 2025",
      flashAmount: 1250000,
      pnlAmount: 1180000,
      periodType: 'monthly'
    },
  },
  parameters: {
    docs: {
      description: {
        story: 'Exemple avec de gros montants en millions d\'euros, écart de 5.9%',
      },
    },
  },
};