import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, CheckCircle, Mail } from "lucide-react";
import logoImage from "@assets/LOGO_1753884244467.jpeg";
import { apiRequest } from "@/lib/queryClient";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await apiRequest("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || "Възникна грешка при изпращането на имейла");
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-white border-b border-gray-100">
          <Link href="/login">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-6 w-6" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">Забравена парола</h1>
          <div className="w-10"></div>
        </div>

        {/* Success Message */}
        <div className="flex-1 flex items-center justify-center px-4">
          <Card className="w-full max-w-md border-none shadow-none bg-transparent">
            <CardContent className="p-0">
              <div className="text-center space-y-6">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                
                <div>
                  <h2 className="text-2xl font-display font-semibold text-gray-900 mb-2">
                    Имейлът е изпратен!
                  </h2>
                  <p className="text-gray-600 mb-4">
                    Изпратихме ви имейл с инструкции за възстановяване на паролата.
                  </p>
                  <p className="text-sm text-gray-500">
                    Проверете входящата си поща и спам папката.
                  </p>
                </div>

                <div className="space-y-4">
                  <Button 
                    onClick={() => window.location.href = 'mailto:'}
                    variant="outline" 
                    className="w-full"
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Отворете имейл приложението
                  </Button>
                  
                  <Link href="/login" className="block">
                    <Button variant="ghost" className="w-full">
                      Обратно към входа
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-gray-100">
        <Link href="/login">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-6 w-6" />
          </Button>
        </Link>
        <h1 className="text-lg font-semibold">Забравена парола</h1>
        <div className="w-10"></div>
      </div>

      {/* Form */}
      <div className="flex-1 flex items-start justify-center px-4 pt-12">
        <Card className="w-full max-w-md border-none shadow-none bg-transparent">
          <CardContent className="p-0">
            <div className="space-y-6">
              {/* Logo */}
              <div className="text-center mb-8">
                <div className="w-16 h-16 rounded-2xl border-2 border-gray-300 bg-white p-2 overflow-hidden mx-auto shadow-sm mb-4">
                  <img src={logoImage} alt="J&A AI" className="w-full h-full object-cover rounded-lg" />
                </div>
                <h2 className="text-2xl font-display font-semibold text-gray-900 mb-2">
                  Забравили сте паролата?
                </h2>
                <p className="text-gray-600">
                  Въведете вашия имейл адрес и ще ви изпратим инструкции за възстановяване.
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                    Имейл адрес
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-black hover:bg-gray-800 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isLoading ? "Изпращане..." : "Изпрати инструкции"}
                </Button>

                <div className="text-center">
                  <span className="text-sm text-gray-600">
                    Спомнихте си паролата?{" "}
                    <Link href="/login" className="text-blue-600 hover:underline font-medium">
                      Обратно към входа
                    </Link>
                  </span>
                </div>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}