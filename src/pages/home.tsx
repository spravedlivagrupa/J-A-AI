import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import logoImage from "@assets/LOGO_1753884244467.jpeg";

export default function Home() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4 relative">
      {/* Language Switcher */}
      <div className="absolute top-4 right-4">
        <LanguageSwitcher />
      </div>

      <div className="max-w-md text-center">
        {/* Real Logo */}
        <div className="w-24 h-24 rounded-3xl border-2 border-gray-300 bg-white p-3 overflow-hidden mx-auto shadow-lg mb-8">
          <img src={logoImage} alt="J&A AI" className="w-full h-full object-cover rounded-2xl" />
        </div>

        {/* Title - exact copy from reference */}
        <h1 className="text-5xl font-display font-bold text-gray-900 mb-6 tracking-tight">
          J&A AI
        </h1>
        
        {/* Description - exact copy from reference */}
        <p className="text-xl text-gray-600 mb-8 font-medium">
          AI Chat Bots
        </p>

        {/* Start Chat Button - exact copy from reference */}
        <Button 
          size="lg" 
          className="text-lg px-8 py-3 w-full"
          onClick={() => window.location.href = '/active-chat'}
        >
          Start Chat
        </Button>
      </div>
    </div>
  );
}