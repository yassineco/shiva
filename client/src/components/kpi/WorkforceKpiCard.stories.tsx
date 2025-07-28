import type { Meta, StoryObj } from '@storybook/react';
import { WorkforceKpiCard } from './WorkforceKpiCard';

const meta: Meta<typeof WorkforceKpiCard> = {
  title: 'KPI/WorkforceKpiCard',
  component: WorkforceKpiCard,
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

// Cas 1 : Performance excellente - tous verts
export const PerformanceExcellente: Story = {
  args: {
    data: {
      tauxAbsence: 2.5, // 🟢 <3%
      tauxProductivite: 92.0, // 🟢 >90%
      tauxDisponibilite: 14.0, // 🟢 <15%
      period: 'Mois en cours',
    },
  },
};

// Cas 2 : Performance mixte - attention requise
export const PerformanceMixte: Story = {
  args: {
    data: {
      tauxAbsence: 5.8, // 🟡 <6%
      tauxProductivite: 88.0, // 🟡 >85%
      tauxDisponibilite: 22.0, // 🔴 >20% (sous-charge)
      period: 'Mois en cours',
    },
  },
};

// Cas 3 : Performance dégradée - alerte générale
export const PerformanceDegradee: Story = {
  args: {
    data: {
      tauxAbsence: 8.2, // 🔴 ≥6%
      tauxProductivite: 79.0, // 🔴 ≤85%
      tauxDisponibilite: 30.0, // 🔴 >20% (forte sous-charge)
      period: 'Mois en cours',
    },
  },
};

// Cas 4 : Situation critique absence mais bonne productivité
export const AbsenceCritique: Story = {
  args: {
    data: {
      tauxAbsence: 9.5, // 🔴 très élevé
      tauxProductivite: 94.0, // 🟢 excellent (compensé par les présents)
      tauxDisponibilite: 12.0, // 🟢 bon taux
      period: 'Semaine critique',
    },
  },
};

// Cas 5 : Surcharge équipe (faible dispo, bonne productivité)
export const EquipeSurchargee: Story = {
  args: {
    data: {
      tauxAbsence: 1.8, // 🟢 très faible
      tauxProductivite: 93.5, // 🟢 excellent
      tauxDisponibilite: 8.5, // 🟢 optimal (équipe bien chargée)
      period: 'Période de pointe',
    },
  },
};