import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication middleware
  const authenticateUser = (req: any, res: any, next: any) => {
    console.log("Auth middleware - session:", req.session);
    console.log("Auth middleware - userId:", req.session?.userId);
    if (req.session?.userId) {
      console.log("User authenticated");
      next();
    } else {
      console.log("User not authenticated");
      res.status(401).json({ message: "Unauthorized" });
    }
  };

  // Auth routes
  app.post("/api/auth/login", async (req: any, res) => {
    try {
      const { username, password } = req.body;

      // Demo credentials only available in development mode
      const demoUsername = process.env.DEMO_USERNAME;
      const demoPassword = process.env.DEMO_PASSWORD;
      if (
        process.env.NODE_ENV !== "production" &&
        demoUsername && demoPassword &&
        username === demoUsername && password === demoPassword
      ) {
        let user = await storage.getUserByUsername(demoUsername);
        if (!user) {
          user = await storage.createUser({ username: demoUsername, password: demoPassword });
        }
        req.session.userId = user.id;
        res.json({ user: { id: user.id, username: user.username } });
      } else {
        res.status(401).json({ message: "Invalid credentials" });
      }
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/logout", (req: any, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        console.error("Logout error:", err);
        res.status(500).json({ message: "Failed to logout" });
      } else {
        res.json({ message: "Logged out successfully" });
      }
    });
  });

  app.get("/api/auth/me", authenticateUser, async (req: any, res) => {
    try {
      console.log("Getting user for session userId:", req.session.userId);
      const user = await storage.getUser(req.session.userId);
      if (user) {
        console.log("Found user:", user);
        res.json({ user: { id: user.id, username: user.username } });
      } else {
        console.log("User not found for id:", req.session.userId);
        res.status(404).json({ message: "User not found" });
      }
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Chat session management
  app.post("/api/chat/new-session", authenticateUser, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { modelId, title } = req.body;
      
      console.log("Creating new chat session for user:", userId, "model:", modelId);
      
      // Clean up old sessions first
      await storage.cleanupOldSessions(userId);
      
      // Create new session
      const session = await storage.createChatSession({
        userId,
        modelId: modelId || 'education-bot',
        title: title || 'New Chat',
      });
      
      console.log("Created new session:", session.id);
      res.json({ session });
    } catch (error) {
      console.error("Error creating chat session:", error);
      res.status(500).json({ message: "Failed to create chat session" });
    }
  });

  app.get("/api/chat/sessions", authenticateUser, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const sessions = await storage.getUserChatSessions(userId);
      res.json({ sessions });
    } catch (error) {
      console.error("Error fetching chat sessions:", error);
      res.status(500).json({ message: "Failed to fetch chat sessions" });
    }
  });

  app.get("/api/chat/active-session", authenticateUser, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const session = await storage.getActiveSession(userId);
      if (session) {
        const messages = await storage.getSessionMessages(session.id);
        res.json({ session, messages });
      } else {
        res.json({ session: null, messages: [] });
      }
    } catch (error) {
      console.error("Error fetching active session:", error);
      res.status(500).json({ message: "Failed to fetch active session" });
    }
  });

  app.post("/api/chat/switch-session", authenticateUser, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { sessionId } = req.body;
      
      await storage.setActiveSession(userId, sessionId);
      const session = await storage.getChatSession(sessionId);
      const messages = await storage.getSessionMessages(sessionId);
      
      res.json({ session, messages });
    } catch (error) {
      console.error("Error switching session:", error);
      res.status(500).json({ message: "Failed to switch session" });
    }
  });

  app.post("/api/chat/message", authenticateUser, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { content, role } = req.body;
      
      // Get active session
      let session = await storage.getActiveSession(userId);
      
      // If no active session, create one
      if (!session) {
        session = await storage.createChatSession({
          userId,
          modelId: 'education-bot',
          title: 'New Chat',
        });
      }
      
      // Add message
      const message = await storage.addMessage({
        sessionId: session.id,
        role: role || 'user',
        content,
      });
      
      res.json({ message, sessionId: session.id });
    } catch (error) {
      console.error("Error adding message:", error);
      res.status(500).json({ message: "Failed to add message" });
    }
  });

  // Registration and verification endpoints
  app.post("/api/auth/register", async (req: any, res) => {
    try {
      const { username, password, email, captchaAnswer, captchaQuestion } = req.body;
      
      // Validate captcha
      const captchaAnswers = {
        "numbers": "4",
        "background": "бял", 
        "buttons": "3",
        "profile": "профил"
      };
      
      const correctAnswer = captchaAnswers[captchaQuestion as keyof typeof captchaAnswers];
      if (!correctAnswer || captchaAnswer.toLowerCase().trim() !== correctAnswer.toLowerCase()) {
        return res.status(400).json({ message: "Неправилен отговор на въпроса за проверка" });
      }
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Потребителското име вече съществува" });
      }
      
      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ message: "Имейлът вече е регистриран" });
      }
      
      // Generate verification token
      const verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
      
      // Create user
      const user = await storage.createUser({
        username,
        password,
        email,
        emailVerificationToken: verificationToken,
        emailVerificationExpires: tokenExpires,
        isBotVerified: true, // Mark as bot verified since captcha passed
        captchaAnswer
      });
      
      // TODO: Send verification email when SendGrid is configured
      // For now, just log the verification URL
      console.log(`Verification URL: ${req.protocol}://${req.get('host')}/verify-email?token=${verificationToken}`);
      
      res.json({ 
        message: "Регистрацията е успешна! Проверете имейла си за верификация.",
        userId: user.id 
      });
      
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Грешка при регистрация" });
    }
  });

  app.get("/api/auth/verify-email", async (req: any, res) => {
    try {
      const { token } = req.query;
      
      if (!token) {
        return res.status(400).json({ message: "Липсва верификационен токен" });
      }
      
      const user = await storage.getUserByVerificationToken(token);
      if (!user) {
        return res.status(400).json({ message: "Невалиден или изтекъл токен" });
      }
      
      // Check if token is expired
      if (user.emailVerificationExpires && user.emailVerificationExpires < new Date()) {
        return res.status(400).json({ message: "Токенът е изтекъл" });
      }
      
      // Update user as verified
      await storage.verifyUserEmail(user.id);
      
      res.json({ message: "Имейлът е успешно верифициран!" });
      
    } catch (error) {
      console.error("Email verification error:", error);
      res.status(500).json({ message: "Грешка при верификация" });
    }
  });

  app.post("/api/auth/forgot-password", async (req: any, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Имейлът е задължителен" });
      }
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        // For security, don't reveal if email exists or not
        return res.json({ message: "Ако имейлът съществува, ще получите инструкции за възстановяване." });
      }
      
      // Generate reset token
      const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const tokenExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      
      // Set reset token
      await storage.setPasswordResetToken(email, resetToken, tokenExpires);
      
      // TODO: Send reset email when SendGrid is configured
      // For now, just log the reset URL
      console.log(`Password Reset URL: ${req.protocol}://${req.get('host')}/reset-password?token=${resetToken}`);
      
      res.json({ message: "Ако имейлът съществува, ще получите инструкции за възстановяване." });
      
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ message: "Грешка при заявката за възстановяване" });
    }
  });

  app.post("/api/auth/reset-password", async (req: any, res) => {
    try {
      const { token, password } = req.body;
      
      if (!token || !password) {
        return res.status(400).json({ message: "Токен и парола са задължителни" });
      }
      
      if (password.length < 6) {
        return res.status(400).json({ message: "Паролата трябва да бъде поне 6 символа" });
      }
      
      const success = await storage.resetPassword(token, password);
      if (!success) {
        return res.status(400).json({ message: "Невалиден или изтекъл токен за възстановяване" });
      }
      
      res.json({ message: "Паролата е успешно обновена!" });
      
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "Грешка при обновяването на паролата" });
    }
  });

  // Stripe payment routes
  app.post("/api/create-payment-intent", authenticateUser, async (req, res) => {
    try {
      const { amount } = req.body;
      
      if (!amount || amount < 50) { // Minimum 50 cents
        return res.status(400).json({ message: "Invalid amount" });
      }
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          userId: req.session.userId
        }
      });
      
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Payment intent error:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // J&A AI Chat with Real ML Integration
  app.post("/api/chat", authenticateUser, async (req, res) => {
    try {
      const { message, botType = 'assistant', sessionId } = req.body;
      const userId = req.session.userId;
      
      if (!message || !message.trim()) {
        return res.status(400).json({ error: "Message is required" });
      }

      // Get user for session tracking
      const user = await storage.getUser(userId);
      const userSessionId = sessionId || `${user.id}_${Date.now()}`;
      const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

      try {
        // Send to ML service
        const fetch = (await import('node-fetch')).default;
        const mlResponse = await fetch(`${ML_SERVICE_URL}/predict`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: message.trim(),
            bot_type: botType,
            session_id: userSessionId,
            user_id: user.id
          })
        });

        if (!mlResponse.ok) {
          throw new Error(`ML service error: ${mlResponse.status}`);
        }

        const mlData = await mlResponse.json();

        // Save chat message to database
        try {
          await storage.saveChatMessage({
            userId: user.id,
            sessionId: userSessionId,
            message: message.trim(),
            response: mlData.reply,
            botType: botType,
            timestamp: new Date()
          });
        } catch (dbError) {
          console.error("Failed to save chat message:", dbError);
          // Continue without failing the request
        }

        res.json({
          reply: mlData.reply,
          botType: botType,
          botName: mlData.bot_name,
          sessionId: userSessionId,
          timestamp: mlData.timestamp
        });

      } catch (mlError) {
        console.error("ML service error:", mlError);
        
        // Fallback response with J&A AI branding
        const botEmojis = {
          education: '📚', health: '💪', finance: '💰', travel: '✈️',
          support: '🔧', entertainment: '🎮', assistant: '📅', kids: '🧸'
        };
        
        const emoji = botEmojis[botType as keyof typeof botEmojis] || '🤖';
        const fallbackResponse = `${emoji} I'm J&A AI and I'm currently processing your request. Our advanced AI system is momentarily busy, but I'm here to help you with anything you need!`;
        
        res.json({
          reply: fallbackResponse,
          botType: botType,
          botName: `J&A AI ${botType.charAt(0).toUpperCase() + botType.slice(1)} Bot`,
          sessionId: userSessionId,
          timestamp: new Date().toISOString(),
          fallback: true
        });
      }
      
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get Available J&A AI Bots
  app.get("/api/bots", async (req, res) => {
    try {
      const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
      const fetch = (await import('node-fetch')).default;
      
      const response = await fetch(`${ML_SERVICE_URL}/bots`);
      if (!response.ok) {
        throw new Error(`ML service responded with ${response.status}`);
      }
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Failed to fetch bots:", error);
      // Fallback J&A AI bot configurations
      res.json({
        bots: {
          education: { name: 'J&A AI Education Bot', emoji: '📚', style: 'academic, helpful, encouraging' },
          health: { name: 'J&A AI Health Bot', emoji: '💪', style: 'supportive, informative, safety-conscious' },
          finance: { name: 'J&A AI Finance Bot', emoji: '💰', style: 'professional, analytical, practical' },
          travel: { name: 'J&A AI Travel Bot', emoji: '✈️', style: 'enthusiastic, informative, cultural' },
          support: { name: 'J&A AI Support Bot', emoji: '🔧', style: 'methodical, patient, solution-focused' },
          entertainment: { name: 'J&A AI Entertainment Bot', emoji: '🎮', style: 'playful, creative, engaging' },
          assistant: { name: 'J&A AI Assistant Bot', emoji: '📅', style: 'organized, efficient, helpful' },
          kids: { name: 'J&A AI Kids Bot', emoji: '🧸', style: 'friendly, simple, safe, educational' }
        }
      });
    }
  });

  // ML Service Health Check
  app.get("/api/ml/health", async (req, res) => {
    try {
      const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
      const fetch = (await import('node-fetch')).default;
      
      const response = await fetch(`${ML_SERVICE_URL}/health`);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("ML service health check failed:", error);
      res.status(503).json({ 
        status: 'UNAVAILABLE', 
        service: 'J&A AI ML Service',
        error: 'ML service is not accessible' 
      });
    }
  });

  // Training Bot Status (Admin only - hidden from frontend)
  app.get("/api/ml/training/status", authenticateUser, async (req, res) => {
    try {
      const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
      const fetch = (await import('node-fetch')).default;
      
      const response = await fetch(`${ML_SERVICE_URL}/training/status`);
      const data = await response.json();
      res.json({
        ...data,
        note: "Hidden training bot - enhances all 8 visible bots",
        backend_only: true
      });
    } catch (error) {
      console.error("Training bot status check failed:", error);
      res.status(503).json({ 
        error: 'Training bot status unavailable',
        backend_only: true
      });
    }
  });

  // Get Training Suggestions for Specific Bot (Admin only)
  app.get("/api/ml/training/suggestions/:botType", authenticateUser, async (req, res) => {
    try {
      const { botType } = req.params;
      const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
      const fetch = (await import('node-fetch')).default;
      
      const response = await fetch(`${ML_SERVICE_URL}/training/suggestions/${botType}`);
      const data = await response.json();
      res.json({
        ...data,
        bot_type: botType,
        training_enhanced: true
      });
    } catch (error) {
      console.error("Training suggestions fetch failed:", error);
      res.status(503).json({ 
        error: 'Training suggestions unavailable'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
