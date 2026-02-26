import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ArrowRight, 
  Bot, 
  Sparkles, 
  Shield, 
  Zap, 
  Users, 
  CheckCircle,
  Star
} from "lucide-react";
import logoImage from "@assets/LOGO_1753884244467.jpeg";

const features = [
  {
    icon: Bot,
    title: "Специализирани AI Ботове",
    description: "Над 8 различни бота за образование, здраве, финанси, пътувания и още"
  },
  {
    icon: Zap,
    title: "Мгновени Отговори", 
    description: "Получавайте експертни съвети и помощ в реalno време"
  },
  {
    icon: Shield,
    title: "Сигурност & Поверителност",
    description: "Вашите разговори са защитени с най-високи стандарти за сигурност"
  },
  {
    icon: Users,
    title: "24/7 Достъпност",
    description: "Нашите AI ботове са на разположение по всяко време на денонощието"
  }
];

const bots = [
  { name: "Education Bot", icon: "📚", description: "Образователни въпроси и учебни материали" },
  { name: "Health Bot", icon: "💪", description: "Здравни съвети и фитнес планове" },
  { name: "Finance Bot", icon: "💰", description: "Финансови консультации и инвестиции" },
  { name: "Travel Bot", icon: "✈️", description: "Планиране на пътувания и препоръки" },
  { name: "Support Bot", icon: "🔧", description: "Техническа поддръжка и помощ" },
  { name: "Entertainment Bot", icon: "🎮", description: "Развлечения, игри и забавления" }
];

const testimonials = [
  {
    name: "Мария П.",
    role: "Студентка",
    content: "Education Bot ми помогна да подготвя изпитите си. Невероятно полезен!"
  },
  {
    name: "Петър И.",
    role: "Предприемач", 
    content: "Finance Bot ми даде отлични съвети за инвестициите. Препоръчвам!"
  },
  {
    name: "Анна С.",
    role: "Пътешественичка",
    content: "Travel Bot планира перфектната ми ваканция в Гърция. Страхотно!"
  }
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl border-2 border-gray-300 bg-white p-1.5 overflow-hidden shadow-sm">
                <img src={logoImage} alt="YoanaAI" className="w-full h-full object-cover rounded-lg" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">YoanaAI</h1>
                <p className="text-xs text-gray-500">Вашият AI асистент</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="ghost" onClick={() => window.location.href = '/login'}>
                Вход
              </Button>
              <Button onClick={() => window.location.href = '/active-chat'}>
                Започни сега
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="mb-8">
            <div className="w-20 h-20 rounded-2xl border-3 border-gray-300 bg-white p-3 overflow-hidden mx-auto shadow-lg mb-6">
              <img src={logoImage} alt="YoanaAI" className="w-full h-full object-cover rounded-xl" />
            </div>
            <h1 className="text-5xl font-bold text-gray-800 mb-4">
              Добре дошли в <span className="text-blue-600">YoanaAI</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Платформа за наем на специализирани AI ботове. Получете експертна помощ в различни области с нашите интелигентни асистенти.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="text-lg px-8 py-3" onClick={() => window.location.href = '/active-chat'}>
                <Sparkles className="w-5 h-5 mr-2" />
                Започни безплатно
              </Button>
              <Button variant="outline" size="lg" className="text-lg px-8 py-3">
                Вижте демото
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Защо да изберете YoanaAI?
            </h2>
            <p className="text-lg text-gray-600">
              Открийте възможностите на нашите специализирани AI ботове
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader className="text-center pb-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Bots Section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Нашите AI Ботове
            </h2>
            <p className="text-lg text-gray-600">
              Специализирани асистенти за всяка ваша нужда
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bots.map((bot, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{bot.icon}</div>
                    <CardTitle className="text-lg">{bot.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>{bot.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Какво казват нашите потребители
            </h2>
            <p className="text-lg text-gray-600">
              Прочетете отзивите на хора, които вече използват YoanaAI
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="pt-6">
                  <div className="flex mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-600 mb-4 italic">"{testimonial.content}"</p>
                  <div>
                    <p className="font-semibold text-gray-800">{testimonial.name}</p>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-4xl font-bold mb-4">
            Готови да започнете?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Присъединете се към хилядите потребители, които вече използват YoanaAI
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-3" onClick={() => window.location.href = '/active-chat'}>
              Започни безплатно
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-3 border-white text-white hover:bg-white hover:text-blue-600">
              Свържете се с нас
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 rounded-lg border-2 border-gray-600 bg-white p-1 overflow-hidden">
                  <img src={logoImage} alt="YoanaAI" className="w-full h-full object-cover rounded-sm" />
                </div>
                <span className="text-lg font-bold">YoanaAI</span>
              </div>
              <p className="text-gray-400 text-sm">
                Вашият надежден партньор за AI решения и автоматизация.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Ботове</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Education Bot</li>
                <li>Health Bot</li>
                <li>Finance Bot</li>
                <li>Travel Bot</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Поддръжка</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Помощен център</li>
                <li>Контакти</li>
                <li>FAQ</li>
                <li>Общност</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Правна информация</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Условия за ползване</li>
                <li>Политика за поверителност</li>
                <li>Бисквитки</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 YoanaAI. Всички права запазени.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}