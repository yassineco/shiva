import { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerClose } from '../ui/drawer';

interface SmartAiAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function SmartAiAssistant({ isOpen, onClose }: SmartAiAssistantProps) {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!currentMessage.trim()) return;

    const userMessage: AiMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: currentMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsLoading(true);

    // Simuler une réponse IA simple
    setTimeout(() => {
      const aiMessage: AiMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: `Je comprends votre question : "${currentMessage}". Je suis en train d'analyser vos données KPI pour vous fournir une réponse détaillée.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="h-[80vh] bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900">
        <DrawerHeader className="border-b bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <DrawerTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-blue-600" />
              Assistant IA BPO
            </DrawerTitle>
            <DrawerClose asChild>
              <Button variant="ghost" size="sm">
                <X className="h-4 w-4" />
              </Button>
            </DrawerClose>
          </div>
        </DrawerHeader>

        <div className="flex-1 flex flex-col p-4 space-y-4 overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-3">
            {messages.length === 0 && (
              <Card className="bg-white/60 dark:bg-gray-800/60">
                <CardHeader>
                  <CardTitle className="text-sm">Bienvenue !</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Je suis votre assistant IA pour l'analyse des KPIs BPO. Posez-moi vos questions !
                  </p>
                </CardContent>
              </Card>
            )}
            
            {messages.map((message) => (
              <Card 
                key={message.id} 
                className={`${
                  message.role === 'user' 
                    ? 'bg-blue-100 dark:bg-blue-900 ml-auto max-w-[80%]' 
                    : 'bg-white dark:bg-gray-800 mr-auto max-w-[80%]'
                }`}
              >
                <CardContent className="p-3">
                  <p className="text-sm">{message.content}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </CardContent>
              </Card>
            ))}
            
            {isLoading && (
              <Card className="bg-white dark:bg-gray-800 mr-auto max-w-[80%]">
                <CardContent className="p-3">
                  <p className="text-sm text-gray-500">L'assistant réfléchit...</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <Input
              value={currentMessage}
              onChange={(e) => setCurrentMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Posez votre question..."
              className="flex-1"
              disabled={isLoading}
            />
            <Button 
              onClick={handleSendMessage} 
              disabled={!currentMessage.trim() || isLoading}
              size="sm"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

// Hook simple pour gérer l'état du drawer
export function useSmartAiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  
  return {
    isOpen,
    openAssistant: () => setIsOpen(true),
    closeAssistant: () => setIsOpen(false)
  };
}