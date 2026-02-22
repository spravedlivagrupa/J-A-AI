import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  Menu, 
  Plus, 
  ArrowLeft, 
  X, 
  PenTool, 
  BookOpen, 
  Image, 
  FileText,
  Paperclip,
  Send,
  Settings,
  Download,
  Crown,
  ChevronRight,
  ChevronLeft,
  Search,
  MessageSquare,
  Smartphone,
  Tablet,
  Code,
  Zap,
  Target,
  Palette
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/useAuth";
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
    description: "Financial consultant for investments, budgeting and economic analysis"
  },
  {
    id: "travel-bot",
    name: "Travel Bot",
    icon: "✈️",
    gradient: "from-sky-500 to-blue-500",
    description: "Travel assistant for trip planning and tourism recommendations"
  },
  {
    id: "support-bot",
    name: "Support Bot",
    icon: "🔧",
    gradient: "from-gray-500 to-slate-500",
    description: "Technical support and help with problem solving"
  },
  {
    id: "entertainment-bot",
    name: "Entertainment Bot",
    icon: "🎮",
    gradient: "from-purple-500 to-pink-500",
    description: "Entertainment bot for games, movies, music and fun activities"
  },
  {
    id: "assistant-bot",
    name: "Assistant Bot",
    icon: "📅",
    gradient: "from-teal-500 to-cyan-500",
    description: "Personal assistant for planning, organization and daily tasks"
  },
  {
    id: "search-bot",
    name: "Deep Search Bot",
    icon: "🔍",
    gradient: "from-rose-500 to-red-500",
    description: "Deep search and analysis of information from multiple sources"
  }
];

const initialChatHistory = [
  {
    type: "assistant",
    content: "Здравейте!",
    time: "сега"
  }
];



export default function ActiveChat() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedModel, setSelectedModel] = useState("education-bot");
  const [chatHistory, setChatHistory] = useState(initialChatHistory);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [chatSessions, setChatSessions] = useState<any[]>([]);
  const [isLoadingNewChat, setIsLoadingNewChat] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showToolsModal, setShowToolsModal] = useState(false);
  const isMobile = useIsMobile();
  const { logout, user } = useAuth();

  // Load data on component mount
  useEffect(() => {
    loadActiveSession();
    loadChatSessions();
  }, []);



  const switchToSession = async (sessionId: string) => {
    try {
      const response = await fetch('/api/chat/switch-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ sessionId }),
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentSessionId(data.session.id);
        setSelectedModel(data.session.modelId);
        
        // Convert messages to chat history format
        const history = data.messages.map((msg: any) => ({
          id: msg.id,
          type: msg.role === 'user' ? 'user' : 'ai',
          content: msg.content,
          time: new Date(msg.createdAt).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }));
        setChatHistory(history);
      }
    } catch (error) {
      console.error('Error switching session:', error);
    }
  };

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
          modelId: selectedModel,
          title: `${aiModels.find(m => m.id === selectedModel)?.name} Chat`,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('New session created:', data.session);
        setCurrentSessionId(data.session.id);
        setChatHistory([]);
        await loadChatSessions();
      } else {
        console.error('Failed to create new chat session');
      }
    } catch (error) {
      console.error('Error creating new chat session:', error);
    } finally {
      setIsLoadingNewChat(false);
    }
  };

  const loadChatSessions = async () => {
    try {
      const response = await fetch('/api/chat/sessions', {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setChatSessions(data.sessions);
      }
    } catch (error) {
      console.error('Error loading chat sessions:', error);
    }
  };

  const loadActiveSession = async () => {
    try {
      const response = await fetch('/api/chat/active-session', {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        if (data.session) {
          setCurrentSessionId(data.session.id);
          setSelectedModel(data.session.modelId);
          // Convert messages to chat history format
          const history = data.messages.map((msg: any) => ({
            id: msg.id,
            type: msg.role === 'user' ? 'user' : 'ai',
            content: msg.content,
            timestamp: new Date(msg.createdAt).toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          }));
          setChatHistory(history);
        }
      }
    } catch (error) {
      console.error('Error loading active session:', error);
    }
  };

  const handleSendMessage = async () => {
    if (message.trim()) {
      const newMessage = {
        id: Date.now(),
        type: "user" as const,
        content: message,
        time: new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setChatHistory([...chatHistory, newMessage]);
      const currentMessage = message;
      setMessage("");

      try {
        // Save message to backend
        await fetch('/api/chat/message', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            content: currentMessage,
            role: 'user',
          }),
        });

        // Simulate AI response
        setTimeout(async () => {
          const aiResponse = {
            id: Date.now() + 1,
            type: "ai" as const,
            content: `I understand you want to know about "${currentMessage}". As your ${
              aiModels.find((m) => m.id === selectedModel)?.name
            }, I'd be happy to help you with that topic. This is a demo response showing how our AI system would process and respond to your query.`,
            time: new Date().toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          };
          setChatHistory((prev) => [...prev, aiResponse]);

          // Save AI response to backend
          await fetch('/api/chat/message', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
              content: aiResponse.content,
              role: 'assistant',
            }),
          });

          // Redirect to conversation page after response
          setTimeout(() => {
            window.location.href = `/conversation?bot=${selectedModel}`;
          }, 500);
        }, 1000);
      } catch (error) {
        console.error('Error sending message:', error);
      }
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
            <img src={logoImage} alt="J&A AI" className="w-full h-full object-cover rounded-sm" />
          </div>
          <span className="text-lg font-semibold text-gray-800">Chatbot Application</span>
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
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <ChevronLeft className={`h-5 w-5 transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`} />
          </Button>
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
                className={`sidebar-button ${model.id === selectedModel ? 'bg-gray-100' : ''}`}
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

        {/* Chat History */}
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-600 mb-3">Chat History</h3>
          <div className="space-y-1">
            {chatSessions.length > 0 ? (
              chatSessions.map((session) => (
                <button
                  key={session.id}
                  className={`w-full text-left px-2 py-2 rounded-lg transition-colors ${
                    session.id === currentSessionId 
                      ? 'bg-blue-100 text-blue-900' 
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                  onClick={() => switchToSession(session.id)}
                >
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4 flex-shrink-0" />
                    <div className="flex-1 truncate">
                      <div className="text-sm font-medium truncate">{session.title}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(session.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="text-sm text-gray-500 px-2 py-1">No chat history yet</div>
            )}
          </div>
        </div>

        {/* Additional Tools */}
        <div className="space-y-1">
          <button 
            className="sidebar-button"
            onClick={() => setShowToolsModal(true)}
          >
            <Settings className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium">Разгледайте инструментите</span>
          </button>
          
          <button 
            className="sidebar-button"
            onClick={() => setShowDownloadModal(true)}
          >
            <Download className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium">Изтегляне на приложението</span>
          </button>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-3 border-t border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
            С
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-gray-900 truncate">Справедлива Група</div>
            <div className="text-xs text-gray-500">spravlivagrupa@gmail.com</div>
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
      {/* Desktop Sidebar */}
      {!isMobile && (
        <div className={`transition-all duration-300 ${sidebarCollapsed ? 'w-0 overflow-hidden' : 'w-80'}`}>
          <Sidebar />
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {isMobile && sidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Mobile Sidebar */}
      {isMobile && (
        <div className={`fixed left-0 top-0 h-full w-80 z-50 transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <Sidebar />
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
                <img src={logoImage} alt="J&A AI" className="w-full h-full object-cover rounded-sm" />
              </div>
              <span className="font-semibold text-gray-800">J&A AI</span>
            </div>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => logout()}
              className="h-8 w-8"
            >
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        )}

        {/* Top Chat Area */}
        <div className="flex-1 flex flex-col items-center justify-center bg-white px-4 py-8">
          <div className="max-w-2xl mx-auto text-center mb-8">
            {/* YoanaAI Logo */}
            <div className="w-12 h-12 rounded-xl border border-gray-300 bg-white p-2 overflow-hidden mx-auto shadow-sm mb-6">
              <img src={logoImage} alt="J&A AI" className="w-full h-full object-cover rounded-lg" />
            </div>
            <h1 className="text-3xl font-display font-semibold text-gray-900 mb-2 tracking-tight">
              Good afternoon
            </h1>
            <p className="text-gray-500 text-lg font-medium">
              How can I help you today?
            </p>
          </div>

          {/* Input Section */}
          <div className="w-full max-w-3xl mx-auto">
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
                {aiModels.find(model => model.id === selectedModel)?.name || "Education Bot"}
              </div>
            </div>
          </div>
        </div>

        {/* Available Models Section */}
        <div className="flex-1 bg-gray-50 px-4 py-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800">Available Models</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {aiModels.map((model) => (
                <button
                  key={model.id}
                  className="p-4 bg-white border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-sm transition-all text-left h-32"
                  onClick={() => {
                    setSelectedModel(model.id);
                    window.location.href = `/conversation?bot=${model.id}`;
                  }}
                >
                  <div className="flex items-start space-x-3 h-full">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center border-2 bg-transparent backdrop-blur-sm relative flex-shrink-0"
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
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">
                        {model.name}
                      </h4>
                      <p className="text-xs text-gray-500 line-clamp-3">
                        {model.description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Download Modal */}
      <Dialog open={showDownloadModal} onOpenChange={setShowDownloadModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Изтегляне на приложението</DialogTitle>
            <DialogDescription>
              Сканирайте QR кода за да изтеглите J&A AI приложението
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-6 py-4">
            <div className="text-center space-y-3">
              <div className="w-32 h-32 mx-auto bg-white border-2 border-gray-200 rounded-lg flex items-center justify-center">
                <div className="w-24 h-24 bg-black rounded grid grid-cols-8 gap-0.5 p-1">
                  {Array.from({ length: 64 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-full h-full ${
                        Math.random() > 0.5 ? 'bg-white' : 'bg-black'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Smartphone className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium">iOS</span>
              </div>
              <p className="text-xs text-gray-500">iPhone и iPad</p>
            </div>
            
            <div className="text-center space-y-3">
              <div className="w-32 h-32 mx-auto bg-white border-2 border-gray-200 rounded-lg flex items-center justify-center">
                <div className="w-24 h-24 bg-black rounded grid grid-cols-8 gap-0.5 p-1">
                  {Array.from({ length: 64 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-full h-full ${
                        Math.random() > 0.6 ? 'bg-white' : 'bg-black'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Tablet className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium">Android</span>
              </div>
              <p className="text-xs text-gray-500">Телефони и таблети</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Tools Modal */}
      <Dialog open={showToolsModal} onOpenChange={setShowToolsModal}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Инструменти за разработчици</DialogTitle>
            <DialogDescription>
              Разгледайте инструментите и възможностите на J&A AI платформата
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-3 mb-3">
                <Code className="w-6 h-6 text-blue-600" />
                <h3 className="font-semibold text-blue-900">API Интеграция</h3>
              </div>
              <p className="text-sm text-blue-700 mb-3">
                Интегрирайте J&A AI в вашите приложения с нашето REST API
              </p>
              <Button variant="outline" size="sm" className="text-blue-600 border-blue-300">
                Документация
              </Button>
            </div>

            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
              <div className="flex items-center space-x-3 mb-3">
                <Zap className="w-6 h-6 text-green-600" />
                <h3 className="font-semibold text-green-900">Автоматизация</h3>
              </div>
              <p className="text-sm text-green-700 mb-3">
                Създавайте автоматизирани workflow-и с нашите AI ботове
              </p>
              <Button variant="outline" size="sm" className="text-green-600 border-green-300">
                Започнете
              </Button>
            </div>

            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg border border-purple-200">
              <div className="flex items-center space-x-3 mb-3">
                <Target className="w-6 h-6 text-purple-600" />
                <h3 className="font-semibold text-purple-900">Персонализация</h3>
              </div>
              <p className="text-sm text-purple-700 mb-3">
                Персонализирайте AI ботовете според вашите нужди
              </p>
              <Button variant="outline" size="sm" className="text-purple-600 border-purple-300">
                Настройки
              </Button>
            </div>

            <div className="bg-gradient-to-r from-orange-50 to-red-50 p-4 rounded-lg border border-orange-200">
              <div className="flex items-center space-x-3 mb-3">
                <Palette className="w-6 h-6 text-orange-600" />
                <h3 className="font-semibold text-orange-900">Дизайн система</h3>
              </div>
              <p className="text-sm text-orange-700 mb-3">
                Използвайте нашата дизайн система в вашите проекти
              </p>
              <Button variant="outline" size="sm" className="text-orange-600 border-orange-300">
                UI Kit
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}