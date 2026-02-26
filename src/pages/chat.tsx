import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Crown
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import logoImage from "@assets/LOGO_1753884244467.jpeg";

const aiModels = [
  {
    id: "education-bot",
    name: "Education Bot",
    icon: "📚",
    gradient: "from-blue-500 to-indigo-500",
    active: true
  },
  {
    id: "health-bot",
    name: "Health Bot", 
    icon: "💪",
    gradient: "from-green-500 to-emerald-500"
  },
  {
    id: "finance-bot",
    name: "Finance Bot",
    icon: "💰",
    gradient: "from-yellow-500 to-orange-500"
  },
  {
    id: "travel-bot",
    name: "Travel Bot",
    icon: "✈️",
    gradient: "from-sky-500 to-blue-500"
  },
  {
    id: "support-bot",
    name: "Support Bot",
    icon: "🔧",
    gradient: "from-gray-500 to-slate-500"
  },
  {
    id: "entertainment-bot",
    name: "Entertainment Bot",
    icon: "🎮",
    gradient: "from-purple-500 to-pink-500"
  },
  {
    id: "assistant-bot",
    name: "Assistant Bot",
    icon: "📅",
    gradient: "from-teal-500 to-cyan-500"
  },
  {
    id: "search-bot",
    name: "Deep Search Bot",
    icon: "🔍",
    gradient: "from-rose-500 to-red-500"
  }
];

const actionButtons = [
  { icon: PenTool, label: "Help me write" },
  { icon: BookOpen, label: "Learn about" },
  { icon: Image, label: "Analyze image" },
  { icon: FileText, label: "Summarize text" }
];

export default function Chat() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedModel, setSelectedModel] = useState("education-bot");
  const isMobile = useIsMobile();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const handleSendMessage = () => {
    if (message.trim()) {
      // Redirect to conversation when sending a message
      window.location.href = '/conversation';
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
          <span className="text-lg font-semibold text-gray-800">YoanaAI</span>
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
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <Button className="w-full justify-start space-x-3 bg-gray-100 hover:bg-gray-200 text-gray-800">
          <Plus className="w-5 h-5" />
          <span className="font-medium">New Chat</span>
        </Button>
      </div>

      {/* AI Models Section */}
      <div className="flex-1 px-4 overflow-y-auto">
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-600 mb-3">My Tools</h3>
          <div className="space-y-1">
            {aiModels.map((model) => (
              <Link key={model.id} href="/conversation">
                <button
                  className={`sidebar-button ${model.active ? 'bg-gray-100' : ''}`}
                  onClick={() => setSelectedModel(model.id)}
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
              </Link>
            ))}
          </div>
        </div>

        {/* Chat History */}
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-600 mb-3">Chats</h3>
          <div className="text-sm text-gray-500 text-center py-4">
            No Chat History
          </div>
        </div>

        {/* Additional Tools */}
        <div className="space-y-1">
          <button className="sidebar-button">
            <Settings className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium">Explore Tools</span>
          </button>
          
          <button className="sidebar-button">
            <Crown className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium">Go Pro</span>
          </button>
          
          <button className="sidebar-button">
            <Download className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium">Download App</span>
          </button>
        </div>
      </div>

      {/* Auth Buttons */}
      <div className="p-4 border-t border-gray-200">
        <div className="space-y-2">
          <Button className="w-full bg-gray-800 hover:bg-gray-900 text-white font-medium">
            Login
          </Button>
          <Button variant="outline" className="w-full">
            Sign up
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <div className="w-80">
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
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
          <div className="max-w-2xl text-center">
            {/* YoanaAI Logo */}
            <div className="mb-6">
              <div className="w-16 h-16 rounded-2xl border-2 border-gray-300 bg-white p-2 overflow-hidden mx-auto shadow-lg">
                <img src={logoImage} alt="YoanaAI" className="w-full h-full object-cover rounded-lg" />
              </div>
            </div>

            {/* Greeting */}
            <h1 className="text-3xl font-semibold text-gray-800 mb-3">
              {getGreeting()}
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              How can I help you today?
            </p>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
              {actionButtons.map((action, index) => (
                <button key={index} className="action-button">
                  <action.icon className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-800">
                    {action.label}
                  </span>
                </button>
              ))}
            </div>

            {/* See More Button */}
            <Button variant="ghost" className="text-primary hover:text-primary/80">
              <Plus className="w-4 h-4 mr-2" />
              See More
            </Button>
          </div>
        </div>

        {/* Input Section */}
        <div className="border-t border-gray-200 bg-white px-4 py-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-end space-x-3">
              {/* Attachment Button */}
              <Button variant="ghost" size="icon" className="flex-shrink-0">
                <Paperclip className="w-5 h-5" />
              </Button>

              {/* Image Upload Button */}
              <Button variant="ghost" className="flex-shrink-0 text-sm">
                <Image className="w-4 h-4 mr-2" />
                Create an image
              </Button>

              {/* Input Field */}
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
                    message.trim() ? 'bg-primary hover:bg-primary/90' : 'bg-gray-800 hover:bg-gray-900'
                  }`}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>

              {/* Model Selector */}
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="flex-shrink-0 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="education-bot">📚 Education Bot</option>
                <option value="health-bot">💪 Health Bot</option>
                <option value="finance-bot">💰 Finance Bot</option>
                <option value="travel-bot">✈️ Travel Bot</option>
                <option value="support-bot">🔧 Support Bot</option>
                <option value="entertainment-bot">🎮 Entertainment Bot</option>
                <option value="assistant-bot">📅 Assistant Bot</option>
                <option value="search-bot">🔍 Deep Search Bot</option>
              </select>
            </div>

            {/* Terms Notice */}
            <div className="mt-3 text-center">
              <p className="text-xs text-gray-500">
                By using YoanaAI, you agree to our{" "}
                <a href="#" className="text-primary hover:underline">
                  Terms of Service
                </a>{" "}
                and acknowledge our{" "}
                <a href="#" className="text-primary hover:underline">
                  Privacy Policy
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
