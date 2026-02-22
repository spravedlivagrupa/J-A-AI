import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import logoImage from "@assets/LOGO_1753884244467.jpeg";

export default function VerifyEmail() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('token');

      if (!token) {
        setStatus("error");
        setMessage("Невалиден верификационен токен");
        return;
      }

      try {
        const response = await fetch(`/api/auth/verify-email?token=${token}`, {
          method: 'GET',
        });

        const data = await response.json();

        if (response.ok) {
          setStatus("success");
          setMessage("Имейлът ви е успешно верифициран!");
        } else {
          setStatus("error");
          setMessage(data.message || "Верификацията не е успешна");
        }
      } catch (error) {
        console.error('Email verification error:', error);
        setStatus("error");
        setMessage("Възникна грешка при верификацията");
      }
    };

    verifyEmail();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-12 h-12 rounded-xl border border-gray-300 bg-white p-2 overflow-hidden mx-auto mb-4">
            <img src={logoImage} alt="J&A AI" className="w-full h-full object-cover rounded-lg" />
          </div>
          <CardTitle className="text-2xl font-semibold">
            Верификация на имейл
          </CardTitle>
          <CardDescription>
            {status === "loading" && "Верифицираме вашия имейл..."}
            {status === "success" && "Имейлът е верифициран успешно"}
            {status === "error" && "Възникна проблем с верификацията"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto">
            {status === "loading" && (
              <div className="bg-blue-100">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              </div>
            )}
            {status === "success" && (
              <div className="bg-green-100">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            )}
            {status === "error" && (
              <div className="bg-red-100">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
            )}
          </div>
          
          <p className="text-sm text-gray-600">
            {message}
          </p>

          {status === "success" && (
            <div className="pt-4">
              <Button
                onClick={() => window.location.href = '/login'}
                className="w-full"
              >
                Влезте в акаунта си
              </Button>
            </div>
          )}

          {status === "error" && (
            <div className="pt-4 space-y-2">
              <Button
                onClick={() => window.location.href = '/register'}
                className="w-full"
                variant="outline"
              >
                Опитайте отново
              </Button>
              <Button
                onClick={() => window.location.href = '/login'}
                className="w-full"
              >
                Обратно към вход
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}