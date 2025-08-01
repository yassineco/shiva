// Dashboard pour afficher les KPIs étendus step by step
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { ExtendedKpiCard, ExtendedKpiData } from '../../components/kpi/ExtendedKpiCard';
import { useExtendedKpiSummary, useKpiDefinitions, useFormattedExtendedKpis } from '../../hooks/useExtendedKpis';
import { BarChart3, TrendingUp, Users, DollarSign, Clock, Target, ChevronRight, Play, Pause } from 'lucide-react';

export default function ExtendedKpisDashboard() {
  const [activeCategory, setActiveCategory] = useState<'finance' | 'rh' | 'production' | 'qualite'>('finance');
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [currentKpiIndex, setCurrentKpiIndex] = useState(0);
  
  // Récupération des données
  const { data: summaryData, isLoading: summaryLoading } = useExtendedKpiSummary({ days: 7 });
  const { data: formattedKpis, isLoading: kpisLoading } = useFormattedExtendedKpis({ 
    category: activeCategory, 
    latest: true 
  });
  const { data: definitions } = useKpiDefinitions(activeCategory);

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying || !formattedKpis || formattedKpis.length === 0) return;

    const interval = setInterval(() => {
      setCurrentKpiIndex(prev => {
        if (prev >= formattedKpis.length - 1) {
          // Passer à la catégorie suivante
          const categories: Array<'finance' | 'rh' | 'production' | 'qualite'> = ['finance', 'rh', 'production', 'qualite'];
          const currentCatIndex = categories.indexOf(activeCategory);
          const nextCategory = categories[(currentCatIndex + 1) % categories.length];
          setActiveCategory(nextCategory);
          return 0;
        }
        return prev + 1;
      });
    }, 3000); // 3 secondes par KPI

    return () => clearInterval(interval);
  }, [isAutoPlaying, formattedKpis, activeCategory]);

  const categoryIcons = {
    finance: <DollarSign className="h-5 w-5" />,
    rh: <Users className="h-5 w-5" />,
    production: <BarChart3 className="h-5 w-5" />,
    qualite: <Target className="h-5 w-5" />
  };

  const categoryLabels = {
    finance: 'Finance',
    rh: 'Ressources Humaines',
    production: 'Production',
    qualite: 'Qualité'
  };

  const categoryDescriptions = {
    finance: 'Budget, CA, Marge, Ratios financiers et opérationnels',
    rh: 'Heures travaillées, Productivité, Encadrement, Absences',
    production: 'Conversion, DMT, Disponibilité et performance opérationnelle',
    qualite: 'Qualité de service, Satisfaction et conformité'
  };

  // Filtrer les KPIs par catégorie pour l'affichage step by step
  const categoryKpis = formattedKpis.filter(kpi => kpi.category === activeCategory);
  const currentKpi = categoryKpis[currentKpiIndex];

  if (summaryLoading || kpisLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement des KPIs étendus...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="p-4 sm:p-6 pt-16 lg:pt-6 space-y-6">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              KPIs Étendus - Affichage Step by Step
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Visualisation progressive des {formattedKpis.length} KPIs intégrés par domaine
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button
              variant={isAutoPlaying ? "secondary" : "default"}
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className="flex items-center space-x-2"
            >
              {isAutoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{isAutoPlaying ? 'Pause' : 'Auto'}</span>
            </Button>
          </div>
        </motion.div>

        {/* Summary Cards */}
        {summaryData && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {Object.entries(summaryData.summary).map(([category, data]) => (
              <Card 
                key={category}
                className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${
                  activeCategory === category ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                }`}
                onClick={() => setActiveCategory(category as any)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {categoryIcons[category as keyof typeof categoryIcons]}
                      <h3 className="font-semibold">{categoryLabels[category as keyof typeof categoryLabels]}</h3>
                    </div>
                    <Badge variant="outline">
                      {Object.keys(data as any).length} KPIs
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {categoryDescriptions[category as keyof typeof categoryDescriptions]}
                  </p>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        )}

        {/* Affichage Step by Step */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-2 border-blue-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-3">
                  {categoryIcons[activeCategory]}
                  <span>{categoryLabels[activeCategory]}</span>
                  <Badge variant="secondary">
                    {currentKpiIndex + 1} / {categoryKpis.length}
                  </Badge>
                </CardTitle>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentKpiIndex(Math.max(0, currentKpiIndex - 1))}
                    disabled={currentKpiIndex === 0}
                  >
                    ←
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentKpiIndex(Math.min(categoryKpis.length - 1, currentKpiIndex + 1))}
                    disabled={currentKpiIndex >= categoryKpis.length - 1}
                  >
                    →
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              <AnimatePresence mode="wait">
                {currentKpi && (
                  <motion.div
                    key={`${activeCategory}-${currentKpiIndex}`}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                    className="max-w-lg mx-auto"
                  >
                    <ExtendedKpiCard 
                      kpi={currentKpi}
                      className="transform scale-110"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
              
              {/* Progress Bar */}
              <div className="mt-6">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Progression</span>
                  <span>{Math.round(((currentKpiIndex + 1) / categoryKpis.length) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div 
                    className="bg-blue-600 h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ 
                      width: `${((currentKpiIndex + 1) / categoryKpis.length) * 100}%` 
                    }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tabs pour affichage en grille */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Tabs value={activeCategory} onValueChange={(value) => setActiveCategory(value as any)}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="finance" className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4" />
                <span>Finance</span>
              </TabsTrigger>
              <TabsTrigger value="rh" className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>RH</span>
              </TabsTrigger>
              <TabsTrigger value="production" className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Production</span>
              </TabsTrigger>
              <TabsTrigger value="qualite" className="flex items-center space-x-2">
                <Target className="h-4 w-4" />
                <span>Qualité</span>
              </TabsTrigger>
            </TabsList>

            {(['finance', 'rh', 'production', 'qualite'] as const).map(category => (
              <TabsContent key={category} value={category} className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {formattedKpis
                    .filter(kpi => kpi.category === category)
                    .map((kpi, index) => (
                      <motion.div
                        key={`${category}-${index}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <ExtendedKpiCard kpi={kpi} />
                      </motion.div>
                    ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </motion.div>

      </div>
    </div>
  );
}