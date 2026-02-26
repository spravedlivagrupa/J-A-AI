import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Menu,
  Send,
  Settings,
  User,
  X,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import logoImage from "@assets/LOGO_1753884244467.jpeg";

const aiModels = [
  {
    id: "education-bot",
    name: "Education Bot",
    icon: "📚",
    gradient: "from-blue-500 to-indigo-500",
    description: "Specialized bot for educational questions, study materials and scientific explanations"
  },
  {
    id: "health-bot",
    name: "Health Bot", 
    icon: "💪",
    gradient: "from-green-500 to-emerald-500",
    description: "Expert bot for health advice, fitness plans and medical information"
  },
  {
    id: "finance-bot",
    name: "Finance Bot",
    icon: "💰",
    gradient: "from-yellow-500 to-orange-500",
    description: "Финансов консултант за инвестиции, бюджетиране и икономически анализи"
  },
  {
    id: "travel-bot",
    name: "Travel Bot",
    icon: "✈️",
    gradient: "from-sky-500 to-blue-500",
    description: "Пътнически помощник за планиране на пътувания и туристически препоръки"
  },
  {
    id: "support-bot",
    name: "Support Bot",
    icon: "🔧",
    gradient: "from-gray-500 to-slate-500",
    description: "Техническа поддръжка и помощ при решаване на проблеми"
  },
  {
    id: "entertainment-bot",
    name: "Entertainment Bot",
    icon: "🎮",
    gradient: "from-purple-500 to-pink-500",
    description: "Развлекателен бот за игри, филми, музика и забавни активности"
  },
  {
    id: "assistant-bot",
    name: "Assistant Bot",
    icon: "📅",
    gradient: "from-teal-500 to-cyan-500",
    description: "Личен асистент за планиране, организация и ежедневни задачи"
  },
  {
    id: "search-bot",
    name: "Deep Search Bot",
    icon: "🔍",
    gradient: "from-rose-500 to-red-500",
    description: "Задълбочено търсене и анализ на информация от множество sources"
  }
];

const getInitialChatHistory = (botId: string) => {
  const bot = aiModels.find(model => model.id === botId) || aiModels[0];
  return [
    {
      type: "assistant",
      content: `Hello! I'm ${bot.name}. ${bot.description}. How can I help you today?`,
      time: "now"
    }
  ];
};

export default function Conversation() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoadingNewChat, setIsLoadingNewChat] = useState(false);
  const isMobile = useIsMobile();
  
  // Get bot from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const botId = urlParams.get('bot') || 'education-bot';
  const selectedBot = aiModels.find(model => model.id === botId) || aiModels[0];
  
  const [chatHistory, setChatHistory] = useState(getInitialChatHistory(botId));

  const handleNewChat = async () => {
    if (isLoadingNewChat) return;
    
    setIsLoadingNewChat(true);
    try {
      console.log('Creating new chat session...');
      const response = await fetch('/api/chat/new-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          modelId: selectedBot.id,
          title: `${selectedBot.name} Chat`,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('New session created:', data.session);
        // Reset chat history to initial state
        setChatHistory(getInitialChatHistory(selectedBot.id));
      } else {
        console.error('Failed to create new chat session');
      }
    } catch (error) {
      console.error('Error creating new chat session:', error);
    } finally {
      setIsLoadingNewChat(false);
    }
  };

  const handleSendMessage = () => {
    if (message.trim()) {
      // Add user message
      const userMessage = {
        type: "user",
        content: message,
        time: "now"
      };
      
      // Add bot response
      const botMessage = {
        type: "assistant",
        content: "Thank you for your message! How can I help you?",
        time: "now"
      };
      
      setChatHistory(prev => [...prev, userMessage, botMessage]);
      setMessage("");
    }
  };

  const renderAIModelIcon = (model: typeof aiModels[0]) => {
    return (
      <span className="text-sm">
        {model.icon}
      </span>
    );
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg border-2 border-gray-300 bg-white p-1 overflow-hidden">
            <img src={logoImage} alt="YoanaAI" className="w-full h-full object-cover rounded-sm" />
          </div>
          <span className="text-lg font-semibold text-gray-800">Приложение за чатбот</span>
        </div>
        {isMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(false)}
            className="h-8 w-8"
          >
            <X className="h-5 w-5" />
          </Button>
        )}
        {!isMobile && (
          <div className="flex items-center space-x-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8"
              onClick={() => window.location.href = '/active-chat'}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              <ChevronLeft className={`h-5 w-5 transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`} />
            </Button>
          </div>
        )}
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <Button 
          className="w-full justify-start space-x-3 bg-gray-100 hover:bg-gray-200 text-gray-800"
          onClick={handleNewChat}
          disabled={isLoadingNewChat}
        >
          <Plus className="w-4 h-4" />
          <span className="font-medium">
            {isLoadingNewChat ? "Creating..." : "New Chat"}
          </span>
        </Button>
      </div>

      {/* AI Models Section */}
      <div className="flex-1 px-4 overflow-y-auto">
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-600 mb-3">My Tools</h3>
          <div className="space-y-1">
            {aiModels.map((model) => (
              <button
                key={model.id}
                className={`sidebar-button ${model.id === selectedBot.id ? 'bg-gray-100' : ''}`}
                onClick={() => window.location.href = `/conversation?bot=${model.id}`}
              >
                <div className="w-6 h-6 rounded-md flex items-center justify-center border-2 bg-transparent backdrop-blur-sm relative"
                     style={{
                       borderColor: model.gradient.includes('blue') ? '#3b82f6' : 
                                   model.gradient.includes('green') ? '#22c55e' :
                                   model.gradient.includes('yellow') ? '#f59e0b' :
                                   model.gradient.includes('sky') ? '#0ea5e9' :
                                   model.gradient.includes('gray') ? '#6b7280' :
                                   model.gradient.includes('purple') ? '#9333ea' :
                                   model.gradient.includes('teal') ? '#14b8a6' :
                                   '#f43f5e',
                       background: model.gradient.includes('blue') ? 'rgba(59, 130, 246, 0.1)' : 
                                   model.gradient.includes('green') ? 'rgba(34, 197, 94, 0.1)' :
                                   model.gradient.includes('yellow') ? 'rgba(245, 158, 11, 0.1)' :
                                   model.gradient.includes('sky') ? 'rgba(14, 165, 233, 0.1)' :
                                   model.gradient.includes('gray') ? 'rgba(107, 114, 128, 0.1)' :
                                   model.gradient.includes('purple') ? 'rgba(147, 51, 234, 0.1)' :
                                   model.gradient.includes('teal') ? 'rgba(20, 184, 166, 0.1)' :
                                   'rgba(244, 63, 94, 0.1)'
                     }}>
                  {renderAIModelIcon(model)}
                </div>
                <span className="text-sm font-medium">{model.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* User Profile */}
      <div className="border-t border-gray-200 p-3">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-green-600 flex items-center justify-center text-white font-medium text-xs">
            С
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-gray-900 truncate">Справедлива Група</div>
            <div className="text-xs text-gray-500">spravedlivagrupagmail.com</div>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6 flex-shrink-0"
            onClick={() => window.location.href = '/profile'}
          >
            <Settings className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      {!isMobile && (
        <div className={`transition-all duration-300 flex-shrink-0 ${sidebarCollapsed ? 'w-0 overflow-hidden' : 'w-80'}`}>
          <Sidebar />
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {isMobile && sidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="w-80 flex-shrink-0">
            <Sidebar />
          </div>
          <div 
            className="flex-1 bg-black bg-opacity-25" 
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Floating Toggle Button when Sidebar is Collapsed */}
      {!isMobile && sidebarCollapsed && (
        <div className="fixed left-4 top-4 z-50">
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10 bg-white shadow-lg border-gray-300"
            onClick={() => setSidebarCollapsed(false)}
            title="Expand Sidebar"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        {isMobile && (
          <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </Button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg border-2 border-gray-300 bg-white p-1 overflow-hidden">
                <img src={logoImage} alt="YoanaAI" className="w-full h-full object-cover rounded-sm" />
              </div>
              <span className="font-semibold text-gray-800">YoanaAI</span>
            </div>
            <div className="w-10"></div>
          </div>
        )}



        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="max-w-4xl mx-auto space-y-4">
            {chatHistory.map((msg, index) => (
              <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex space-x-3 max-w-3xl ${msg.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center">
                    {msg.type === 'user' ? (
                      <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center text-white font-medium text-sm">
                        С
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-lg border-2 border-gray-300 bg-white p-1 overflow-hidden">
                        <img src={logoImage} alt="YoanaAI" className="w-full h-full object-cover rounded-sm" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className={`rounded-lg p-3 ${
                      msg.type === 'user' 
                        ? 'bg-gray-100 text-gray-800' 
                        : 'bg-white border border-gray-200 shadow-sm'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Input Section */}
        <div className="border-t border-gray-200 bg-white px-4 py-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-end space-x-3">
              <div className="flex-1 relative">
                <textarea
                  placeholder="Type a message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                  className="w-full h-24 pr-12 bg-gray-50 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent resize-none p-3"
                  rows={3}
                />
                <Button
                  onClick={handleSendMessage}
                  size="icon"
                  className={`absolute right-2 bottom-2 h-8 w-8 rounded-lg ${
                    message.trim() ? 'bg-black hover:bg-gray-800' : 'bg-gray-800 hover:bg-gray-900'
                  }`}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex-shrink-0 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium">
                {selectedBot.name}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}