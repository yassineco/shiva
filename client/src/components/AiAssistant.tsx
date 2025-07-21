import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  X, 
  Send, 
  Bot, 
  User,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

interface AiAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  context?: {
    data: any;
    site: string;
    period: string;
  };
}

export default function AiAssistant({ isOpen, onClose, context }: AiAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'assistant',
      content: 'Bonjour ! Je suis votre assistant IA SHIVA. Je peux vous aider à analyser vos KPIs et répondre à vos questions sur les performances de vos sites. Que souhaitez-vous savoir ?',
      timestamp: new Date(),
      suggestions: [
        'Quels sites ont une marge < 25% ?',
        'Montre la tendance du turnover',
        'Écart SLA par activité',
        'Analyse du taux de transformation'
      ]
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const analyzeQuery = (query: string): string => {
    const lowerQuery = query.toLowerCase();
    
    // Mock intelligent responses based on context data
    if (lowerQuery.includes('marge') || lowerQuery.includes('margin')) {
      const sites = context?.data?.finance?.margin?.sites || [];
      const lowMarginSites = sites.filter((site: any) => site.margin < 25);
      
      if (lowMarginSites.length > 0) {
        return `Attention ! J'ai identifié ${lowMarginSites.length} site(s) avec une marge inférieure à 25% :
        
${lowMarginSites.map((site: any) => `• ${site.site}: ${site.margin}%`).join('\n')}

Recommandations :
1. Analyser les coûts opérationnels de ces sites
2. Optimiser la répartition des activités à forte valeur ajoutée
3. Réviser les tarifs clients si possible`;
      } else {
        return `Excellente nouvelle ! Tous vos sites maintiennent une marge supérieure à 25%. 
        
Marges actuelles :
${sites.map((site: any) => `• ${site.site}: ${site.margin}%`).join('\n')}`;
      }
    }
    
    if (lowerQuery.includes('turnover') || lowerQuery.includes('rotation')) {
      const turnoverData = context?.data?.hr?.turnover?.data || [];
      const latestMonth = turnoverData[turnoverData.length - 1];
      
      return `Analyse du turnover pour ${latestMonth?.month || 'le mois en cours'} :

• Turnover volontaire : ${latestMonth?.voluntary || 'N/A'}%
• Turnover involontaire : ${latestMonth?.involuntary || 'N/A'}%
• Total : ${(latestMonth?.voluntary + latestMonth?.involuntary) || 'N/A'}%

Tendance sur 3 mois : ${turnoverData.length > 1 ? 'stable avec légères variations' : 'données insuffisantes'}

Actions recommandées :
1. Focus sur la rétention des talents (turnover volontaire)
2. Améliorer le processus de recrutement
3. Renforcer l'onboarding et la formation`;
    }
    
    if (lowerQuery.includes('transformation') || lowerQuery.includes('conversion')) {
      const conversion = context?.data?.televente?.conversion;
      const performance = ((conversion?.rate || 0) / (conversion?.target || 100)) * 100;
      
      return `Analyse du taux de transformation :

• Taux actuel : ${conversion?.rate || 'N/A'}%
• Objectif : ${conversion?.target || 'N/A'}%
• Performance vs objectif : ${performance.toFixed(1)}%

${performance >= 95 ? '✅ Objectif atteint' : '⚠️ Écart à combler'}

Leviers d'amélioration :
1. Formation des équipes de vente
2. Optimisation des scripts de vente
3. Amélioration de la qualification des leads`;
    }
    
    if (lowerQuery.includes('csat') || lowerQuery.includes('satisfaction')) {
      const quality = context?.data?.quality;
      
      return `Indicateurs de satisfaction client :

• CSAT : ${quality?.csat?.score || 'N/A'}% (objectif : ${quality?.csat?.target || 'N/A'}%)
• REIT : ${quality?.reit?.score || 'N/A'}% (objectif : ${quality?.reit?.target || 'N/A'}%)

${(quality?.csat?.score || 0) >= (quality?.csat?.target || 0) ? '✅ CSAT dans l\'objectif' : '⚠️ CSAT à améliorer'}
${(quality?.reit?.score || 0) >= (quality?.reit?.target || 0) ? '✅ REIT dans l\'objectif' : '⚠️ REIT à améliorer'}

Plan d'actions :
1. Coaching ciblé des agents
2. Révision des process qualité
3. Amélioration continue basée sur les feedbacks`;
    }
    
    // Default response for unrecognized queries
    return `Je comprends votre question sur "${query}". 

Voici ce que je peux analyser avec les données actuelles :

📊 **Domaines disponibles :**
• Finance : CA, marges, prévisions
• RH : turnover, absentéisme
• Qualité : CSAT, REIT, benchmarks
• Télévente : CA par activité, transformation
• COPC : conformité, radar des 8 dimensions

Posez-moi une question plus spécifique sur l'un de ces domaines pour une analyse détaillée !`;
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI processing time
    setTimeout(() => {
      const assistantResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: analyzeQuery(inputValue),
        timestamp: new Date(),
        suggestions: [
          'Analyse détaillée de ce KPI',
          'Comparer avec les autres sites',
          'Voir les tendances historiques',
          'Proposer un plan d\'action'
        ]
      };

      setMessages(prev => [...prev, assistantResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-4xl h-[80vh] mx-4"
          >
            <Card className="h-full flex flex-col">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Bot className="h-6 w-6" />
                    Assistant IA SHIVA
                    <Badge variant="secondary" className="bg-white/20 text-white">
                      Site: {context?.site === 'all' ? 'Tous' : context?.site}
                    </Badge>
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClose}
                    className="text-white hover:bg-white/20"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col p-0">
                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] ${message.type === 'user' ? 'order-2' : 'order-1'}`}>
                        <div className={`flex items-start gap-2 ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            message.type === 'user' 
                              ? 'bg-blue-600 text-white' 
                              : 'bg-purple-600 text-white'
                          }`}>
                            {message.type === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                          </div>
                          <div className={`rounded-lg p-3 ${
                            message.type === 'user'
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                          }`}>
                            <div className="whitespace-pre-wrap">{message.content}</div>
                            <div className="text-xs opacity-70 mt-1">
                              {message.timestamp.toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                        
                        {/* Suggestions */}
                        {message.type === 'assistant' && message.suggestions && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {message.suggestions.map((suggestion, index) => (
                              <Button
                                key={index}
                                variant="outline"
                                size="sm"
                                onClick={() => handleSuggestionClick(suggestion)}
                                className="text-xs"
                              >
                                {suggestion}
                              </Button>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  
                  {/* Typing indicator */}
                  {isTyping && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-start"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center">
                          <Bot className="h-4 w-4 text-white" />
                        </div>
                        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Input
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Posez votre question sur les KPIs..."
                      className="flex-1"
                      disabled={isTyping}
                    />
                    <Button 
                      onClick={handleSendMessage}
                      disabled={!inputValue.trim() || isTyping}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {/* Quick suggestions */}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[
                      'Performance sites',
                      'Tendances qualité',
                      'Analyse financière',
                      'Recommandations'
                    ].map((suggestion) => (
                      <Button
                        key={suggestion}
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="text-xs"
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}