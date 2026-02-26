import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/contexts/LanguageContext";
import { Send, Bot, User, Sparkles, Loader2 } from "lucide-react";

interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  botType?: string;
  botName?: string;
}

interface BotConfig {
  name: string;
  emoji: string;
  style: string;
}

const translations = {
  en: {
    title: "J&A AI - Intelligent Chat",
    subtitle: "Chat with our 8 specialized AI assistants",
    selectBot: "Select AI Assistant",
    placeholder: "Type your message here...",
    send: "Send",
    typing: "AI is thinking...",
    error: "Failed to send message. Please try again.",
    loading: "Loading assistants...",
    fallback: "J&A AI Assistant",
    welcome: "Welcome to J&A AI! How can I help you today?"
  },
  bg: {
    title: "J&A AI - Интелигентен чат",
    subtitle: "Чатете с нашите 8 специализирани AI асистента",
    selectBot: "Изберете AI асистент",
    placeholder: "Напишете вашето съобщение тук...",
    send: "Изпрати",
    typing: "AI мисли...",
    error: "Неуспешно изпращане. Моля опитайте отново.",
    loading: "Зареждане на асистентите...",
    fallback: "J&A AI Асистент",
    welcome: "Добре дошли в J&A AI! Как мога да ви помогна днес?"
  }
};

export default function AIChat() {
  const { language } = useLanguage();
  const t = translations[language];
  const queryClient = useQueryClient();
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      content: t.welcome,
      role: 'assistant',
      timestamp: new Date(),
      botType: 'assistant',
      botName: 'J&A AI Assistant'
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [selectedBot, setSelectedBot] = useState("assistant");
  const [sessionId] = useState(() => `session_${Date.now()}`);
  const [isMobile, setIsMobile] = useState(false);
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Mobile detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch available bots
  const { data: botsData, isLoading: botsLoading } = useQuery({
    queryKey: ['/api/bots'],
    retry: 1,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { message: string; botType: string; sessionId: string }) => {
      return apiRequest("POST", "/api/chat", data);
    },
    onSuccess: (response) => {
      const aiMessage: ChatMessage = {
        id: `ai_${Date.now()}`,
        content: response.reply,
        role: 'assistant',
        timestamp: new Date(response.timestamp),
        botType: response.botType,
        botName: response.botName
      };
      
      setMessages(prev => [...prev, aiMessage]);
      scrollToBottom();
    },
    onError: (error) => {
      console.error('Chat error:', error);
      const errorMessage: ChatMessage = {
        id: `error_${Date.now()}`,
        content: t.error,
        role: 'assistant',
        timestamp: new Date(),
        botType: selectedBot,
        botName: t.fallback
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  });

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollAreaRef.current?.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }, 100);
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || sendMessageMutation.isPending) return;

    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      content: inputMessage,
      role: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageToSend = inputMessage;
    setInputMessage("");
    
    scrollToBottom();

    // Send to AI
    sendMessageMutation.mutate({
      message: messageToSend,
      botType: selectedBot,
      sessionId: sessionId
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getBotEmoji = (botType: string): string => {
    const emojiMap: { [key: string]: string } = {
      education: '📚', health: '💪', finance: '💰', travel: '✈️',
      support: '🔧', entertainment: '🎮', assistant: '📅', kids: '🧸'
    };
    return emojiMap[botType] || '🤖';
  };

  const bots = botsData?.bots || {
    education: { name: 'J&A AI Education Bot', emoji: '📚', style: 'academic' },
    health: { name: 'J&A AI Health Bot', emoji: '💪', style: 'supportive' },
    finance: { name: 'J&A AI Finance Bot', emoji: '💰', style: 'professional' },
    travel: { name: 'J&A AI Travel Bot', emoji: '✈️', style: 'enthusiastic' },
    support: { name: 'J&A AI Support Bot', emoji: '🔧', style: 'methodical' },
    entertainment: { name: 'J&A AI Entertainment Bot', emoji: '🎮', style: 'playful' },
    assistant: { name: 'J&A AI Assistant Bot', emoji: '📅', style: 'organized' },
    kids: { name: 'J&A AI Kids Bot', emoji: '🧸', style: 'friendly' }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-900 ${isMobile ? 'pb-24' : ''}`}>
      <div className={`container mx-auto p-4 max-w-4xl ${isMobile ? 'pb-4' : ''}`}>
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {t.title}
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300">{t.subtitle}</p>
        </div>

        {/* Bot Selection */}
        <Card className="mb-4 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Bot className="w-4 h-4" />
              {t.selectBot}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {botsLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                {t.loading}
              </div>
            ) : (
              <Select value={selectedBot} onValueChange={setSelectedBot}>
                <SelectTrigger className="bg-white/50 dark:bg-gray-700/50">
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      <span>{getBotEmoji(selectedBot)}</span>
                      <span>{bots[selectedBot as keyof typeof bots]?.name || t.fallback}</span>
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(bots).map(([key, bot]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <span>{bot.emoji}</span>
                        <span>{bot.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="mb-4 border-0 shadow-xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
          <CardContent className="p-0">
            <ScrollArea 
              ref={scrollAreaRef}
              className={`${isMobile ? 'h-[60vh]' : 'h-[500px]'} p-4`}
            >
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {message.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white text-sm font-medium shrink-0">
                        {getBotEmoji(message.botType || 'assistant')}
                      </div>
                    )}
                    
                    <div
                      className={`${isMobile ? 'max-w-[85%]' : 'max-w-[80%]'} rounded-2xl px-4 py-3 ${
                        message.role === 'user'
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white ml-auto'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                      }`}
                    >
                      {message.role === 'assistant' && message.botName && (
                        <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1">
                          {message.botName}
                        </div>
                      )}
                      <p className="text-sm leading-relaxed">{message.content}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>

                    {message.role === 'user' && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-blue-500 flex items-center justify-center text-white shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ))}
                
                {sendMessageMutation.isPending && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white text-sm font-medium">
                      {getBotEmoji(selectedBot)}
                    </div>
                    <div className="bg-gray-100 dark:bg-gray-700 rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t.typing}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Input Area */}
        <Card className={`border-0 shadow-lg bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm ${isMobile ? 'fixed bottom-4 left-4 right-4' : ''}`}>
          <CardContent className="p-4">
            <div className="flex gap-3">
              <Input
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={t.placeholder}
                className={`flex-1 bg-white/50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 focus:border-indigo-500 dark:focus:border-indigo-400 ${isMobile ? 'min-h-[44px] text-base' : ''}`}
                disabled={sendMessageMutation.isPending}
                style={isMobile ? { fontSize: '16px' } : {}}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || sendMessageMutation.isPending}
                className={`bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 ${isMobile ? 'min-h-[44px] min-w-[44px]' : ''}`}
              >
                {sendMessageMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    {t.send}
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Status */}
        <div className="text-center mt-4">
          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
            J&A AI Online
          </Badge>
        </div>
      </div>
    </div>
  );
}