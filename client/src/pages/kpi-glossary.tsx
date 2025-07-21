import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  BookOpen, 
  AlertTriangle, 
  AlertCircle, 
  XCircle,
  Filter,
  Download
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';

interface KpiGlossaryItem {
  id: number;
  measure: string;
  description: string;
  volet: string;
  category: string;
  cqte_surveiller: number | null;
  cqte_alarmant: number | null;
  cqte_critique: number | null;
  leads_surveiller: number | null;
  leads_alarmant: number | null;
  leads_critique: number | null;
  parc_surveiller: number | null;
  parc_alarmant: number | null;
  parc_critique: number | null;
  unit: string;
}

export default function KpiGlossary() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVolet, setFilterVolet] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const { data: glossaryData, isLoading } = useQuery<KpiGlossaryItem[]>({
    queryKey: ['kpi-glossary'],
    queryFn: async () => {
      const response = await fetch('/api/kpi/glossary');
      return response.json();
    }
  });

  const filteredData = glossaryData?.filter(item => {
    const matchesSearch = item.measure.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVolet = filterVolet === 'all' || item.volet === filterVolet;
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    
    return matchesSearch && matchesVolet && matchesCategory;
  }) || [];

  const getAlertIcon = (level: 'surveiller' | 'alarmant' | 'critique') => {
    switch (level) {
      case 'surveiller':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'alarmant':
        return <AlertCircle className="h-4 w-4 text-orange-500" />;
      case 'critique':
        return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getVoletColor = (volet: string) => {
    switch (volet) {
      case 'PRODUCTIVITE':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'FINANCIER':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'QUALITE DE PRESTATION':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'VALEUR DE PRESTATION':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatThreshold = (value: number | null, unit: string) => {
    if (value === null) return '-';
    return `${value}${unit}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 min-h-screen">
      {/* Header */}
      <motion.div 
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
            <BookOpen className="h-10 w-10 text-primary" />
            Glossaire des KPIs SFR
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Définitions, seuils d'alerte et métriques pour les campagnes CQTE, LEADS et PARC
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div 
        className="flex flex-wrap gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="flex items-center gap-2 flex-1 min-w-[300px]">
          <Search className="h-4 w-4 text-gray-400" />
          <Input
            placeholder="Rechercher une mesure ou description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />
        </div>
        
        <Select value={filterVolet} onValueChange={setFilterVolet}>
          <SelectTrigger className="w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Volet" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les volets</SelectItem>
            <SelectItem value="PRODUCTIVITE">Productivité</SelectItem>
            <SelectItem value="FINANCIER">Financier</SelectItem>
            <SelectItem value="QUALITE DE PRESTATION">Qualité</SelectItem>
            <SelectItem value="VALEUR DE PRESTATION">Valeur</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Catégorie" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes catégories</SelectItem>
            <SelectItem value="Production">Production</SelectItem>
            <SelectItem value="Finance">Finance</SelectItem>
            <SelectItem value="Qualite">Qualité</SelectItem>
            <SelectItem value="Televente">Télévente</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* KPI Grid */}
      <motion.div 
        className="grid grid-cols-1 xl:grid-cols-2 gap-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        {filteredData.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
          >
            <Card className="h-full">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-bold text-gray-900 dark:text-gray-100">
                      {item.measure}
                    </CardTitle>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {item.description}
                    </p>
                  </div>
                  <Badge className={getVoletColor(item.volet)}>
                    {item.volet}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Seuils d'alerte */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300">
                    Seuils d'Alerte par Campagne
                  </h4>
                  
                  {/* CQTE */}
                  {(item.cqte_surveiller || item.cqte_alarmant || item.cqte_critique) && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-blue-800 dark:text-blue-200">CQTE</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="flex items-center gap-1">
                          {getAlertIcon('surveiller')}
                          <span>À Surveiller: {formatThreshold(item.cqte_surveiller, item.unit)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {getAlertIcon('alarmant')}
                          <span>Alarmant: {formatThreshold(item.cqte_alarmant, item.unit)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {getAlertIcon('critique')}
                          <span>Critique: {formatThreshold(item.cqte_critique, item.unit)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* LEADS */}
                  {(item.leads_surveiller || item.leads_alarmant || item.leads_critique) && (
                    <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-green-800 dark:text-green-200">LEADS</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="flex items-center gap-1">
                          {getAlertIcon('surveiller')}
                          <span>À Surveiller: {formatThreshold(item.leads_surveiller, item.unit)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {getAlertIcon('alarmant')}
                          <span>Alarmant: {formatThreshold(item.leads_alarmant, item.unit)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {getAlertIcon('critique')}
                          <span>Critique: {formatThreshold(item.leads_critique, item.unit)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* PARC */}
                  {(item.parc_surveiller || item.parc_alarmant || item.parc_critique) && (
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-purple-800 dark:text-purple-200">PARC</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="flex items-center gap-1">
                          {getAlertIcon('surveiller')}
                          <span>À Surveiller: {formatThreshold(item.parc_surveiller, item.unit)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {getAlertIcon('alarmant')}
                          <span>Alarmant: {formatThreshold(item.parc_alarmant, item.unit)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {getAlertIcon('critique')}
                          <span>Critique: {formatThreshold(item.parc_critique, item.unit)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {filteredData.length === 0 && (
        <motion.div 
          className="text-center py-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            Aucun KPI trouvé
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Essayez de modifier vos critères de recherche ou filtres.
          </p>
        </motion.div>
      )}
    </div>
  );
}