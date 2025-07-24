import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Loader2, Lightbulb, Filter, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerClose } from '../ui/drawer';
import { useSmartAiContext } from '../../hooks/ai/useSmartAiContext';
import { askAi } from '../../utils/ai/askAi';
import { AiMessage, SmartAiAssistantProps, FilterSuggestion } from '../../../shared/types/ai';
import { KpiContext } from '../../types/hierarchy';

interface SmartAiAssistantPropsWithContext extends SmartAiAssistantProps {
  role: KpiContext['role'];
  context: KpiContext;
  currentPageData?: any;
}

export function SmartAiAssistant({ 
  isOpen, 
  onClose, 
  onFilterSuggested,
  role,
  context,
  currentPageData,
  aiEnabled = true 
}: SmartAiAssistantPropsWithContext) {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const aiContext = useSmartAiContext({ role, context, currentPageData });

  // Suggestions prédéfinies selon le rôle
  const getSuggestedQuestions = () => {
    const baseSuggestions = [
      "Analyse des performances actuelles",
      "Quels sont les points d'amélioration prioritaires ?",
      "Comparaison avec les objectifs"
    ];

    const roleSuggestions = {
      CEO: [
        "Quels sites sous-performent ?",
        "Analyse de la marge consolidée",
        "ROI par rapport aux investissements"
      ],
      Director: [
        "Quelles activités ont un shrinkage élevé ?",
        "Analyse du profit par FTE",
        "Tendance de l'absentéisme par site"
      ],
      Activity: [
        "Performance des équipes",
        "Écarts qualité vs objectifs",
        "Productivité par superviseur"
      ],
      ROP: [
        "Pic d'activité en temps réel",
        "Gestion des pauses optimale",
        "SLA en danger immédiat"
      ],
      Supervisor: [
        "Top 3 agents en qualité",
        "Plans de formation nécessaires",
        "Coaching individuel prioritaire"
      ]
    };

    return [...baseSuggestions, ...(roleSuggestions[role] || [])];
  };

  const suggestions = getSuggestedQuestions();

  // Auto-scroll vers le bas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus sur l'input quand ouvert
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Message de bienvenue contextuel
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: AiMessage = {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: `Bonjour ! Je suis votre analyste BPO dédié au niveau ${role}. Je peux analyser vos KPIs actuels et vous proposer des insights précis basés sur vos données en temps réel.`,
        timestamp: new Date(),
        context: {
          role,
          hierarchyPath: aiContext.hierarchyPath,
          period: aiContext.period,
          kpiData: aiContext.kpiData,
          performanceIndicators: aiContext.performanceData
        }
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, role, aiContext.hierarchyPath, aiContext.period, aiContext.kpiData, aiContext.performanceData]);

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || currentMessage.trim();
    if (!textToSend || isLoading) return;

    const messageToSend = textToSend;
    setCurrentMessage('');
    setShowSuggestions(false);
    setIsLoading(true);

    // Ajouter le message utilisateur
    const userMessage: AiMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: messageToSend,
      timestamp: new Date(),
      context: {
        role,
        hierarchyPath: aiContext.hierarchyPath,
        period: aiContext.period,
        kpiData: aiContext.kpiData,
        performanceIndicators: aiContext.performanceData
      }
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      // Préparer l'historique pour l'IA
      const conversationHistory = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      // Appel à l'IA avec contexte enrichi
      const aiResponse = await askAi({
        question: messageToSend,
        context: {
          role,
          hierarchyPath: aiContext.hierarchyPath,
          period: aiContext.period,
          kpiData: aiContext.kpiData,
          performanceIndicators: aiContext.performanceData
        },
        conversationHistory
      });

      // Ajouter la réponse IA
      const assistantMessage: AiMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: aiResponse.content,
        timestamp: new Date(),
        context: {
          role,
          hierarchyPath: aiContext.hierarchyPath,
          period: aiContext.period,
          kpiData: aiContext.kpiData,
          performanceIndicators: aiContext.performanceData
        }
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Gérer les suggestions de filtres
      if (aiResponse.suggestedFilters && aiResponse.suggestedFilters.length > 0 && onFilterSuggested) {
        // Afficher les suggestions comme options cliquables
        setTimeout(() => {
          aiResponse.suggestedFilters?.forEach(filter => {
            if (onFilterSuggested) {
              // Les suggestions peuvent être appliquées via callback
            }
          });
        }, 1000);
      }

    } catch (error) {
      console.error('Erreur lors de l\'envoi à l\'IA:', error);
      
      const errorMessage: AiMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: "Désolé, je rencontre une difficulté technique. Pouvez-vous reformuler votre question ?",
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setCurrentMessage(suggestion);
    handleSendMessage(suggestion);
  };

  if (!aiEnabled) {
    return null;
  }

  return (
    <>
      {/* Bouton flottant */}
      {!isOpen && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="fixed bottom-6 right-6 z-50"
        >
          <Button
            onClick={() => setShowSuggestions(true)}
            size="lg"
            className="rounded-full w-14 h-14 bg-blue-600 hover:bg-blue-700 shadow-lg"
          >
            <MessageCircle className="h-6 w-6" />
          </Button>
        </motion.div>
      )}

      {/* Drawer principal */}
      <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DrawerContent className="h-[85vh] max-w-3xl mx-auto">
          <DrawerHeader className="border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <MessageCircle className="h-5 w-5 text-white" />
                </div>
                <div>
                  <DrawerTitle>Assistant IA BPO</DrawerTitle>
                  <p className="text-sm text-gray-500">
                    Niveau {role} • {aiContext.hierarchyPath.site?.name || 'Global'}
                  </p>
                </div>
              </div>
              <DrawerClose asChild>
                <Button variant="ghost" size="sm">
                  <X className="h-4 w-4" />
                </Button>
              </DrawerClose>
            </div>
          </DrawerHeader>

          <div className="flex-1 flex flex-col">
            {/* Zone de messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[calc(80vh-200px)]">
              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg p-4 ${
                        message.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                      }`}
                    >
                      <div className="text-sm whitespace-pre-wrap leading-relaxed break-words overflow-wrap-anywhere">
                        {message.content}
                      </div>
                      <p className="text-xs opacity-70 mt-2">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Indicateur de frappe */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3 flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Analyse en cours...</span>
                  </div>
                </motion.div>
              )}

              {/* Suggestions */}
              {showSuggestions && messages.length <= 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <Lightbulb className="h-4 w-4" />
                    <span>Questions suggérées :</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {suggestions.slice(0, 6).map((suggestion, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        className="text-left justify-start h-auto p-3 text-sm whitespace-normal break-words"
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Zone de saisie */}
            <div className="border-t p-4">
              <div className="flex space-x-2">
                <Input
                  ref={inputRef}
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Posez votre question sur les KPIs..."
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button
                  onClick={() => handleSendMessage()}
                  disabled={!currentMessage.trim() || isLoading}
                  size="sm"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {/* Indicateurs de contexte */}
              <div className="flex items-center space-x-2 mt-2">
                <Badge variant="secondary" className="text-xs">
                  {aiContext.kpiData.length} KPIs actifs
                </Badge>
                {aiContext.hierarchyPath.site && (
                  <Badge variant="outline" className="text-xs">
                    {aiContext.hierarchyPath.site.name}
                  </Badge>
                )}
                {aiContext.hierarchyPath.activity && (
                  <Badge variant="outline" className="text-xs">
                    {aiContext.hierarchyPath.activity.name}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

// Hook pour intégrer facilement dans les dashboards
export function useSmartAiAssistant() {
  const [isOpen, setIsOpen] = useState(false);

  const openAssistant = () => setIsOpen(true);
  const closeAssistant = () => setIsOpen(false);

  return {
    isOpen,
    openAssistant,
    closeAssistant,
    SmartAiAssistant
  };
}