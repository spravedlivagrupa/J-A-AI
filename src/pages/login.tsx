import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "wouter";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { SiGoogle, SiApple } from "react-icons/si";
import logoImage from "@assets/LOGO_1753884244467.jpeg";
import { useAuth } from "@/hooks/useAuth";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    console.log('Form submitted with:', { username, password });
    
    const result = await login(username, password);
    
    console.log('Login result:', result);
    
    if (result.success) {
      console.log('Login successful, redirecting to /active-chat');
      // Use a shorter delay and force reload
      setTimeout(() => {
        window.location.replace('/active-chat');
      }, 200);
    } else {
      console.log('Login failed:', result.error);
      setError(result.error || "Login failed");
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-gray-100">
        <Link href="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-6 w-6" />
          </Button>
        </Link>
        <h1 className="text-lg font-semibold">{t('auth.login')}</h1>
        <LanguageSwitcher />
      </div>

      {/* Login Form */}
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
                  {t('auth.login')} to your account
                </h2>
                <p className="text-gray-600">
                  Welcome back! Please enter your credentials.
                </p>
                <p className="text-sm text-blue-600 font-medium">
                  Demo: {t('auth.username').toLowerCase()} "1", {t('auth.password').toLowerCase()} "1"
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="username" className="text-sm font-medium text-gray-900">
                    {t('auth.username')}
                  </Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder={t('auth.usernamePlaceholder')}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-3 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium text-gray-900">
                    {t('auth.password')}
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder={t('auth.passwordPlaceholder')}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-3 pr-10 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-gray-500" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-500" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link href="/forgot-password" className="text-sm text-blue-600 hover:underline">
                    {t('auth.forgotPassword')}
                  </Link>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-black hover:bg-gray-800 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isLoading ? t('auth.loggingIn') : t('auth.login')}
                </Button>

                <div className="text-center">
                  <span className="text-sm text-gray-600">
                    Няmate акаунт?{" "}
                    <Link href="/register" className="text-blue-600 hover:underline font-medium">
                      Регистрирайте се
                    </Link>
                  </span>
                </div>
              </form>

              {/* Social Login Options */}
              <div className="space-y-3">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or continue with</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className="w-full py-3" disabled>
                    <SiGoogle className="w-5 h-5 mr-2" />
                    Google
                  </Button>
                  <Button variant="outline" className="w-full py-3" disabled>
                    <SiApple className="w-5 h-5 mr-2" />
                    Apple
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}