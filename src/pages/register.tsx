import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Mail, CheckCircle, AlertCircle } from "lucide-react";
import logoImage from "@assets/LOGO_1753884244467.jpeg";
import captcha1 from "@assets/4ат 1_1753891674707.png";
import captcha2 from "@assets/Screenshot 2025-07-30 173129_1753885947523.png";
import captcha3 from "@assets/Screenshot 2025-07-30 174025_1753886492151.png";
import captcha4 from "@assets/профил_1753902081524.png";

const captchaQuestions = [
  {
    image: captcha1,
    question: "Колко числа виждате на картинката?",
    answer: "4",
    id: "numbers"
  },
  {
    image: captcha2,
    question: "Какъв цвят има фонът на картинката?",
    answer: "бял",
    id: "background"
  },
  {
    image: captcha3,
    question: "Колко бутона има на картинката?",
    answer: "3",
    id: "buttons"
  },
  {
    image: captcha4,
    question: "Какво е написано в горния ляв ъгъл?",
    answer: "профил",
    id: "profile"
  }
];

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    email: "",
    captchaAnswer: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentCaptcha, setCurrentCaptcha] = useState(0);
  const [emailSent, setEmailSent] = useState(false);
  const [verificationStep, setVerificationStep] = useState("register"); // register, email-sent, verified
  const { toast } = useToast();

  useEffect(() => {
    // Randomly select a captcha question
    setCurrentCaptcha(Math.floor(Math.random() * captchaQuestions.length));
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (!formData.username.trim()) {
      toast({
        title: "Грешка",
        description: "Моля въведете потребителско име",
        variant: "destructive"
      });
      return false;
    }

    if (!formData.email.trim()) {
      toast({
        title: "Грешка", 
        description: "Моля въведете имейл адрес",
        variant: "destructive"
      });
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: "Грешка",
        description: "Моля въведете валиден имейл адрес",
        variant: "destructive"
      });
      return false;
    }

    if (formData.password.length < 6) {
      toast({
        title: "Грешка",
        description: "Паролата трябва да е поне 6 символа",
        variant: "destructive"
      });
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Грешка",
        description: "Паролите не съвпадат",
        variant: "destructive"
      });
      return false;
    }

    if (!formData.captchaAnswer.trim()) {
      toast({
        title: "Грешка",
        description: "Моля отговорете на въпроса за проверка",
        variant: "destructive"
      });
      return false;
    }

    return true;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
          email: formData.email,
          captchaAnswer: formData.captchaAnswer,
          captchaQuestion: captchaQuestions[currentCaptcha].id
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setVerificationStep("email-sent");
        setEmailSent(true);
        toast({
          title: "Регистрацията е успешна",
          description: "Проверете имейла си за верификационна връзка",
        });
      } else {
        toast({
          title: "Грешка при регистрация",
          description: data.message || "Възникна грешка",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: "Грешка",
        description: "Възникна неочаквана грешка",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const refreshCaptcha = () => {
    setCurrentCaptcha(Math.floor(Math.random() * captchaQuestions.length));
    setFormData(prev => ({ ...prev, captchaAnswer: "" }));
  };

  if (verificationStep === "email-sent") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-12 h-12 rounded-xl border border-gray-300 bg-white p-2 overflow-hidden mx-auto mb-4">
              <img src={logoImage} alt="J&A AI" className="w-full h-full object-cover rounded-lg" />
            </div>
            <CardTitle className="text-2xl font-semibold">Проверете имейла си</CardTitle>
            <CardDescription>
              Изпратихме верификационна връзка на {formData.email}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <Mail className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-sm text-gray-600">
              Кликнете върху връзката в имейла за да завършите регистрацията
            </p>
            <div className="pt-4">
              <Button
                variant="outline"
                onClick={() => window.location.href = '/login'}
                className="w-full"
              >
                Обратно към вход
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-12 h-12 rounded-xl border border-gray-300 bg-white p-2 overflow-hidden mx-auto mb-4">
            <img src={logoImage} alt="J&A AI" className="w-full h-full object-cover rounded-lg" />
          </div>
          <CardTitle className="text-2xl font-semibold">Създайте акаунт</CardTitle>
          <CardDescription>
            Регистрирайте се за J&A AI платформата
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Потребителско име</Label>
              <Input
                id="username"
                type="text"
                value={formData.username}
                onChange={(e) => handleInputChange("username", e.target.value)}
                placeholder="Въведете потребителско име"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Имейл адрес</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="Въведете имейл адрес"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Парола</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  placeholder="Въведете парола"
                  disabled={isLoading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Потвърдете паролата</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                  placeholder="Потвърдете паролата"
                  disabled={isLoading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {/* Captcha Section */}
            <div className="space-y-3 border rounded-lg p-4 bg-gray-50">
              <Label>Проверка че не сте бот</Label>
              <div className="text-center">
                <img 
                  src={captchaQuestions[currentCaptcha].image} 
                  alt="Captcha" 
                  className="max-w-full h-32 object-contain mx-auto rounded border"
                />
              </div>
              <p className="text-sm font-medium text-center">
                {captchaQuestions[currentCaptcha].question}
              </p>
              <div className="flex space-x-2">
                <Input
                  value={formData.captchaAnswer}
                  onChange={(e) => handleInputChange("captchaAnswer", e.target.value)}
                  placeholder="Вашият отговор"
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={refreshCaptcha}
                  disabled={isLoading}
                >
                  ↻
                </Button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? "Регистриране..." : "Регистрирайте се"}
            </Button>

            <div className="text-center text-sm text-gray-600">
              Вече имате акаунт?{" "}
              <button
                type="button"
                onClick={() => window.location.href = '/login'}
                className="text-blue-600 hover:underline"
              >
                Влезте тук
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}