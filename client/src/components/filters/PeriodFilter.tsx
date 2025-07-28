import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "lucide-react";

export type PeriodType = 'current-month' | 'last-month' | 'current-quarter' | 'last-quarter' | 'current-semester' | 'last-semester' | 'ytd' | 'last-year';

interface PeriodFilterProps {
  value: PeriodType;
  onChange: (period: PeriodType) => void;
  className?: string;
}

export const PERIOD_OPTIONS = {
  'current-month': 'Mois en cours',
  'last-month': 'Mois dernier',
  'current-quarter': 'Trimestre en cours',
  'last-quarter': 'Trimestre dernier',
  'current-semester': 'Semestre en cours',
  'last-semester': 'Semestre dernier',
  'ytd': 'Année en cours (YTD)',
  'last-year': 'Année dernière'
} as const;

export function PeriodFilter({ value, onChange, className }: PeriodFilterProps) {
  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="flex items-center space-x-3">
          <Calendar className="h-4 w-4 text-blue-600" />
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Période d'analyse</label>
            <Select value={value} onValueChange={onChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sélectionner une période" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current-month">Mois en cours</SelectItem>
                <SelectItem value="last-month">Mois dernier</SelectItem>
                <SelectItem value="current-quarter">Trimestre en cours</SelectItem>
                <SelectItem value="last-quarter">Trimestre dernier</SelectItem>
                <SelectItem value="current-semester">Semestre en cours</SelectItem>
                <SelectItem value="last-semester">Semestre dernier</SelectItem>
                <SelectItem value="ytd">Année en cours (YTD)</SelectItem>
                <SelectItem value="last-year">Année dernière</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Fonction utilitaire pour obtenir les données financières selon la période
export function getFinancialDataByPeriod(period: PeriodType) {
  const baseData = {
    'current-month': {
      budget: 4370000,
      chiffreAffaires: 4100000,
      label: 'Janvier 2025'
    },
    'last-month': {
      budget: 4200000,
      chiffreAffaires: 4350000,
      label: 'Décembre 2024'
    },
    'current-quarter': {
      budget: 13110000, // 3 mois
      chiffreAffaires: 12450000,
      label: 'Q1 2025'
    },
    'last-quarter': {
      budget: 12600000,
      chiffreAffaires: 13100000,
      label: 'Q4 2024'
    },
    'current-semester': {
      budget: 26220000, // 6 mois
      chiffreAffaires: 24800000,
      label: 'S1 2025'
    },
    'last-semester': {
      budget: 25200000,
      chiffreAffaires: 26200000,
      label: 'S2 2024'
    },
    'ytd': {
      budget: 52440000, // 12 mois
      chiffreAffaires: 49600000,
      label: 'YTD 2025'
    },
    'last-year': {
      budget: 50400000,
      chiffreAffaires: 52400000,
      label: 'Année 2024'
    }
  };

  return baseData[period];
}