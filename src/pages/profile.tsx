import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  User,
  Lock,
  Link,
  CreditCard,
  Receipt,
  FileText,
  AlertTriangle,
  HelpCircle,
  LogOut,
  Camera,
  Save
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import logoImage from "@assets/LOGO_1753884244467.jpeg";
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface ProfileSection {
  id: string;
  title: string;
  icon: any;
  items?: { id: string; title: string; icon: any }[];
}

const profileSections: ProfileSection[] = [
  {
    id: "profile",
    title: "Профил",
    icon: User,
    items: [
      { id: "profile-main", title: "Профил", icon: User },
      { id: "password-change", title: "Промяна на паролата", icon: Lock },
      { id: "login-connection", title: "Вход Връзка", icon: Link }
    ]
  },
  {
    id: "plan",
    title: "План", 
    icon: CreditCard,
    items: [
      { id: "plans", title: "Планове", icon: CreditCard },
      { id: "billing-data", title: "Данни за фактуриране", icon: Receipt },
      { id: "invoices", title: "Фактури", icon: FileText }
    ]
  },
  {
    id: "general",
    title: "Общо",
    icon: HelpCircle,
    items: [
      { id: "danger-zone", title: "Опасна зона", icon: AlertTriangle },
      { id: "support", title: "Поддръжка", icon: HelpCircle },
      { id: "logout", title: "Изход", icon: LogOut }
    ]
  }
];

// Stripe Payment Form Component
const PaymentForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [amount, setAmount] = useState(9.99);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + '/profile?section=billing-data',
      },
    });

    if (error) {
      toast({
        title: "Грешка при плащането",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Плащането е успешно!",
        description: "Благодарим ви за покупката!",
      });
    }

    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label className="text-sm font-medium text-gray-700">
          Сума за плащане
        </Label>
        <div className="mt-1 flex items-center space-x-2">
          <span className="text-lg font-semibold">${amount}</span>
          <span className="text-sm text-gray-500">USD</span>
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium text-gray-700 mb-3 block">
          Данни за плащане
        </Label>
        <div className="p-4 border border-gray-200 rounded-lg">
          <PaymentElement />
        </div>
      </div>

      <Button 
        type="submit" 
        disabled={!stripe || isProcessing}
        className="w-full bg-green-600 hover:bg-green-700"
      >
        {isProcessing ? "Обработва се..." : `Плати $${amount}`}
      </Button>
    </form>
  );
};

export default function Profile() {
  const [activeSection, setActiveSection] = useState("profile-main");
  const [displayName, setDisplayName] = useState("Spravedliva Grupa");
  const [email, setEmail] = useState("spravedlivagrupa@gmail.com");
  const [clientSecret, setClientSecret] = useState("");
  const { user } = useAuth();
  const { toast } = useToast();

  // Create PaymentIntent when billing-data section is accessed
  useEffect(() => {
    if (activeSection === "billing-data" && !clientSecret) {
      fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ amount: 9.99 }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.clientSecret) {
            setClientSecret(data.clientSecret);
          } else {
            toast({
              title: "Грешка",
              description: "Не успях да създам payment intent",
              variant: "destructive",
            });
          }
        })
        .catch((error) => {
          console.error("Error creating payment intent:", error);
          toast({
            title: "Грешка",
            description: "Проблем със създаването на плащането",
            variant: "destructive",
          });
        });
    }
  }, [activeSection, clientSecret, toast]);

  const handleSave = () => {
    // Save profile changes
    console.log("Saving profile changes...");
  };

  const handleLogout = () => {
    // Clear session and redirect to login
    fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    window.location.href = "/";
  };

  const renderProfileContent = () => {
    switch (activeSection) {
      case "profile-main":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Профил</h2>
              <p className="text-gray-600 mt-1">Управлявайте личната си информация</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-green-600 flex items-center justify-center text-white text-2xl font-bold">
                      S
                    </div>
                    <button className="absolute bottom-0 right-0 w-6 h-6 bg-gray-600 rounded-full flex items-center justify-center text-white">
                      <Camera className="w-3 h-3" />
                    </button>
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Снимка на профила</h3>
                    <p className="text-sm text-gray-600">Кликнете върху аватара, за да качите персонализиран такъв от вашите файлове.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="displayName" className="text-sm font-medium text-gray-700">
                      Показвано име
                    </Label>
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                      Имейл
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
                    <Save className="w-4 h-4 mr-2" />
                    Запазване
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );

      case "password-change":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Промяна на паролата</h2>
              <p className="text-gray-600 mt-1">Актуализирайте вашата парола за сигурност</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="currentPassword" className="text-sm font-medium text-gray-700">
                    Текуща парола
                  </Label>
                  <Input id="currentPassword" type="password" className="mt-1" />
                </div>

                <div>
                  <Label htmlFor="newPassword" className="text-sm font-medium text-gray-700">
                    Нова парола
                  </Label>
                  <Input id="newPassword" type="password" className="mt-1" />
                </div>

                <div>
                  <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                    Потвърдете новата парола
                  </Label>
                  <Input id="confirmPassword" type="password" className="mt-1" />
                </div>

                <div className="flex justify-end">
                  <Button className="bg-green-600 hover:bg-green-700">
                    Актуализиране на паролата
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );

      case "plans":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Планове</h2>
              <p className="text-gray-600 mt-1">Управлявайте вашия абонаментен план</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Безплатен план</h3>
                <p className="text-gray-600 mb-4">Основни функции за начинаещи</p>
                <ul className="space-y-2 mb-6">
                  <li className="text-sm text-gray-600">• 10 съобщения на ден</li>
                  <li className="text-sm text-gray-600">• Основни AI модели</li>
                  <li className="text-sm text-gray-600">• Базова поддръжка</li>
                </ul>
                <Button variant="outline" className="w-full">Текущ план</Button>
              </div>

              <div className="bg-white rounded-lg border border-green-200 p-6 ring-2 ring-green-500">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Pro план</h3>
                <p className="text-gray-600 mb-4">Разширени функции за професионалисти</p>
                <ul className="space-y-2 mb-6">
                  <li className="text-sm text-gray-600">• Неограничени съобщения</li>
                  <li className="text-sm text-gray-600">• Всички AI модели</li>
                  <li className="text-sm text-gray-600">• Приоритетна поддръжка</li>
                  <li className="text-sm text-gray-600">• Персонализирани функции</li>
                </ul>
                <Button className="w-full bg-green-600 hover:bg-green-700">
                  Надградете за $9.99/месец
                </Button>
              </div>
            </div>
          </div>
        );

      case "billing-data":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Данни за фактуриране</h2>
              <p className="text-gray-600 mt-1">Управлявайте вашите данни за плащане с Stripe</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              {!clientSecret ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full" />
                  <span className="ml-3 text-gray-600">Зареждане на плащането...</span>
                </div>
              ) : (
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <PaymentForm />
                </Elements>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">Информация за сигурността</h3>
              <p className="text-xs text-gray-600">
                Всички плащания се обработват сигурно чрез Stripe. Данните на вашата карта не се съхраняват на нашите сървъри.
              </p>
            </div>
          </div>
        );

      case "invoices":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Фактури</h2>
              <p className="text-gray-600 mt-1">Преглед на вашите фактури и плащания</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-6">
                <p className="text-center text-gray-500 py-8">
                  Няма налични фактури. Фактурите ще се появят тук след първото ви плащане.
                </p>
              </div>
            </div>
          </div>
        );

      case "danger-zone":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Опасна зона</h2>
              <p className="text-gray-600 mt-1">Необратими действия с вашия акаунт</p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
                  <div>
                    <h3 className="text-lg font-semibold text-red-900">Изтриване на акаунт</h3>
                    <p className="text-red-700 mt-1">
                      Това действие е необратимо и ще изтрие всички ваши данни, включително чат история, настройки и абонамент.
                    </p>
                  </div>
                </div>
                <Button variant="destructive" className="bg-red-600 hover:bg-red-700">
                  Изтриване на акаунт
                </Button>
              </div>
            </div>
          </div>
        );

      case "support":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Поддръжка</h2>
              <p className="text-gray-600 mt-1">Получете помощ и поддръжка</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <HelpCircle className="w-8 h-8 text-green-600 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Често задавани въпроси</h3>
                <p className="text-gray-600 mb-4">Намерете отговори на най-честите въпроси</p>
                <Button variant="outline">Прегледайте FAQ</Button>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <User className="w-8 h-8 text-green-600 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Свържете се с нас</h3>
                <p className="text-gray-600 mb-4">Изпратете ни съобщение за директна поддръжка</p>
                <Button className="bg-green-600 hover:bg-green-700">Свържете се</Button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg border-2 border-gray-300 bg-white p-1 overflow-hidden">
                  <img src={logoImage} alt="J&A AI" className="w-full h-full object-cover rounded-sm" />
                </div>
                <span className="font-semibold text-gray-800">Профил</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.location.href = '/active-chat'}
                className="text-gray-900 hover:bg-gray-100 hover:text-black flex items-center gap-1"
              >
                <ArrowLeft className="w-4 h-4" />
                обратно в чата
              </Button>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto p-4">
            <nav className="space-y-6">
              {profileSections.map((section) => (
                <div key={section.id}>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                    {section.title}
                  </h3>
                  <div className="space-y-1">
                    {section.items?.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          if (item.id === 'logout') {
                            handleLogout();
                          } else {
                            setActiveSection(item.id);
                          }
                        }}
                        className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                          activeSection === item.id
                            ? 'bg-green-100 text-green-900'
                            : item.id === 'logout'
                            ? 'text-red-600 hover:bg-red-50'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <item.icon className="w-4 h-4" />
                        <span className="text-sm font-medium">{item.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-8">
            {renderProfileContent()}
          </div>
        </div>
      </div>
    </div>
  );
}