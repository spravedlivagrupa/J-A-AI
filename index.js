// server/index.ts
import express2 from "express";
import session from "express-session";

// server/routes.ts
import { createServer } from "http";

// server/storage.ts
import { randomUUID } from "crypto";
var MemStorage = class {
  users;
  chatSessions;
  chatMessages;
  constructor() {
    this.users = /* @__PURE__ */ new Map();
    this.chatSessions = /* @__PURE__ */ new Map();
    this.chatMessages = /* @__PURE__ */ new Map();
  }
  async getUser(id) {
    return this.users.get(id);
  }
  async getUserByUsername(username) {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }
  async getUserByEmail(email) {
    return Array.from(this.users.values()).find(
      (user) => user.email === email
    );
  }
  async getUserByVerificationToken(token) {
    return Array.from(this.users.values()).find(
      (user) => user.emailVerificationToken === token
    );
  }
  async getUserByPasswordResetToken(token) {
    return Array.from(this.users.values()).find(
      (user) => user.passwordResetToken === token
    );
  }
  async createUser(insertUser) {
    const id = randomUUID();
    const user = {
      ...insertUser,
      id,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.users.set(id, user);
    return user;
  }
  async verifyUserEmail(userId) {
    const user = this.users.get(userId);
    if (user) {
      user.isEmailVerified = true;
      user.emailVerificationToken = null;
      user.emailVerificationExpires = null;
      user.updatedAt = /* @__PURE__ */ new Date();
      this.users.set(userId, user);
    }
  }
  async setPasswordResetToken(email, token, expires) {
    const user = await this.getUserByEmail(email);
    if (user) {
      user.passwordResetToken = token;
      user.passwordResetExpires = expires;
      user.updatedAt = /* @__PURE__ */ new Date();
      this.users.set(user.id, user);
      return user;
    }
    return void 0;
  }
  async resetPassword(token, newPassword) {
    const user = await this.getUserByPasswordResetToken(token);
    if (user && user.passwordResetExpires && user.passwordResetExpires > /* @__PURE__ */ new Date()) {
      user.password = newPassword;
      user.passwordResetToken = null;
      user.passwordResetExpires = null;
      user.updatedAt = /* @__PURE__ */ new Date();
      this.users.set(user.id, user);
      return true;
    }
    return false;
  }
  async createChatSession(insertSession) {
    const id = randomUUID();
    const session2 = {
      ...insertSession,
      id,
      isActive: true,
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    };
    Array.from(this.chatSessions.values()).filter((s) => s.userId === insertSession.userId).forEach((s) => s.isActive = false);
    this.chatSessions.set(id, session2);
    this.chatMessages.set(id, []);
    return session2;
  }
  async getChatSession(id) {
    return this.chatSessions.get(id);
  }
  async getUserChatSessions(userId, limit = 3) {
    return Array.from(this.chatSessions.values()).filter((session2) => session2.userId === userId).sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).slice(0, limit);
  }
  async setActiveSession(userId, sessionId) {
    Array.from(this.chatSessions.values()).filter((s) => s.userId === userId).forEach((s) => s.isActive = false);
    const session2 = this.chatSessions.get(sessionId);
    if (session2) {
      session2.isActive = true;
      session2.updatedAt = /* @__PURE__ */ new Date();
    }
  }
  async getActiveSession(userId) {
    return Array.from(this.chatSessions.values()).find((session2) => session2.userId === userId && session2.isActive);
  }
  async addMessage(insertMessage) {
    const id = randomUUID();
    const message = {
      ...insertMessage,
      id,
      createdAt: /* @__PURE__ */ new Date()
    };
    const messages = this.chatMessages.get(insertMessage.sessionId) || [];
    messages.push(message);
    this.chatMessages.set(insertMessage.sessionId, messages);
    const session2 = this.chatSessions.get(insertMessage.sessionId);
    if (session2) {
      session2.updatedAt = /* @__PURE__ */ new Date();
    }
    return message;
  }
  async getSessionMessages(sessionId) {
    return this.chatMessages.get(sessionId) || [];
  }
  async cleanupOldSessions(userId) {
    const sessions = await this.getUserChatSessions(userId, 10);
    const sessionsToKeep = sessions.slice(0, 3);
    const sessionsToDelete = sessions.slice(3);
    sessionsToDelete.forEach((session2) => {
      this.chatSessions.delete(session2.id);
      this.chatMessages.delete(session2.id);
    });
  }
};
var storage = new MemStorage();

// server/routes.ts
import Stripe from "stripe";
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("Missing required Stripe secret: STRIPE_SECRET_KEY");
}
var stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16"
});
async function registerRoutes(app2) {
  const authenticateUser = (req, res, next) => {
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
  app2.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      console.log("Login attempt:", { username, password });
      if (username === "1" && password === "1") {
        console.log("Valid credentials, creating session...");
        let user = await storage.getUserByUsername("1");
        if (!user) {
          console.log("Creating new demo user...");
          user = await storage.createUser({ username: "1", password: "1" });
        }
        console.log("Setting session userId:", user.id);
        req.session.userId = user.id;
        console.log("Session saved successfully");
        res.json({ user: { id: user.id, username: user.username } });
      } else {
        console.log("Invalid credentials");
        res.status(401).json({ message: "Invalid credentials" });
      }
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        res.status(500).json({ message: "Failed to logout" });
      } else {
        res.json({ message: "Logged out successfully" });
      }
    });
  });
  app2.get("/api/auth/me", authenticateUser, async (req, res) => {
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
  app2.post("/api/chat/new-session", authenticateUser, async (req, res) => {
    try {
      const userId = req.session.userId;
      const { modelId, title } = req.body;
      console.log("Creating new chat session for user:", userId, "model:", modelId);
      await storage.cleanupOldSessions(userId);
      const session2 = await storage.createChatSession({
        userId,
        modelId: modelId || "education-bot",
        title: title || "New Chat"
      });
      console.log("Created new session:", session2.id);
      res.json({ session: session2 });
    } catch (error) {
      console.error("Error creating chat session:", error);
      res.status(500).json({ message: "Failed to create chat session" });
    }
  });
  app2.get("/api/chat/sessions", authenticateUser, async (req, res) => {
    try {
      const userId = req.session.userId;
      const sessions = await storage.getUserChatSessions(userId);
      res.json({ sessions });
    } catch (error) {
      console.error("Error fetching chat sessions:", error);
      res.status(500).json({ message: "Failed to fetch chat sessions" });
    }
  });
  app2.get("/api/chat/active-session", authenticateUser, async (req, res) => {
    try {
      const userId = req.session.userId;
      const session2 = await storage.getActiveSession(userId);
      if (session2) {
        const messages = await storage.getSessionMessages(session2.id);
        res.json({ session: session2, messages });
      } else {
        res.json({ session: null, messages: [] });
      }
    } catch (error) {
      console.error("Error fetching active session:", error);
      res.status(500).json({ message: "Failed to fetch active session" });
    }
  });
  app2.post("/api/chat/switch-session", authenticateUser, async (req, res) => {
    try {
      const userId = req.session.userId;
      const { sessionId } = req.body;
      await storage.setActiveSession(userId, sessionId);
      const session2 = await storage.getChatSession(sessionId);
      const messages = await storage.getSessionMessages(sessionId);
      res.json({ session: session2, messages });
    } catch (error) {
      console.error("Error switching session:", error);
      res.status(500).json({ message: "Failed to switch session" });
    }
  });
  app2.post("/api/chat/message", authenticateUser, async (req, res) => {
    try {
      const userId = req.session.userId;
      const { content, role } = req.body;
      let session2 = await storage.getActiveSession(userId);
      if (!session2) {
        session2 = await storage.createChatSession({
          userId,
          modelId: "education-bot",
          title: "New Chat"
        });
      }
      const message = await storage.addMessage({
        sessionId: session2.id,
        role: role || "user",
        content
      });
      res.json({ message, sessionId: session2.id });
    } catch (error) {
      console.error("Error adding message:", error);
      res.status(500).json({ message: "Failed to add message" });
    }
  });
  app2.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password, email, captchaAnswer, captchaQuestion } = req.body;
      const captchaAnswers = {
        "numbers": "4",
        "background": "\u0431\u044F\u043B",
        "buttons": "3",
        "profile": "\u043F\u0440\u043E\u0444\u0438\u043B"
      };
      const correctAnswer = captchaAnswers[captchaQuestion];
      if (!correctAnswer || captchaAnswer.toLowerCase().trim() !== correctAnswer.toLowerCase()) {
        return res.status(400).json({ message: "\u041D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u0435\u043D \u043E\u0442\u0433\u043E\u0432\u043E\u0440 \u043D\u0430 \u0432\u044A\u043F\u0440\u043E\u0441\u0430 \u0437\u0430 \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0430" });
      }
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "\u041F\u043E\u0442\u0440\u0435\u0431\u0438\u0442\u0435\u043B\u0441\u043A\u043E\u0442\u043E \u0438\u043C\u0435 \u0432\u0435\u0447\u0435 \u0441\u044A\u0449\u0435\u0441\u0442\u0432\u0443\u0432\u0430" });
      }
      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ message: "\u0418\u043C\u0435\u0439\u043B\u044A\u0442 \u0432\u0435\u0447\u0435 \u0435 \u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0438\u0440\u0430\u043D" });
      }
      const verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1e3);
      const user = await storage.createUser({
        username,
        password,
        email,
        emailVerificationToken: verificationToken,
        emailVerificationExpires: tokenExpires,
        isBotVerified: true,
        // Mark as bot verified since captcha passed
        captchaAnswer
      });
      console.log(`Verification URL: ${req.protocol}://${req.get("host")}/verify-email?token=${verificationToken}`);
      res.json({
        message: "\u0420\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u044F\u0442\u0430 \u0435 \u0443\u0441\u043F\u0435\u0448\u043D\u0430! \u041F\u0440\u043E\u0432\u0435\u0440\u0435\u0442\u0435 \u0438\u043C\u0435\u0439\u043B\u0430 \u0441\u0438 \u0437\u0430 \u0432\u0435\u0440\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u044F.",
        userId: user.id
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "\u0413\u0440\u0435\u0448\u043A\u0430 \u043F\u0440\u0438 \u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u044F" });
    }
  });
  app2.get("/api/auth/verify-email", async (req, res) => {
    try {
      const { token } = req.query;
      if (!token) {
        return res.status(400).json({ message: "\u041B\u0438\u043F\u0441\u0432\u0430 \u0432\u0435\u0440\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u043E\u043D\u0435\u043D \u0442\u043E\u043A\u0435\u043D" });
      }
      const user = await storage.getUserByVerificationToken(token);
      if (!user) {
        return res.status(400).json({ message: "\u041D\u0435\u0432\u0430\u043B\u0438\u0434\u0435\u043D \u0438\u043B\u0438 \u0438\u0437\u0442\u0435\u043A\u044A\u043B \u0442\u043E\u043A\u0435\u043D" });
      }
      if (user.emailVerificationExpires && user.emailVerificationExpires < /* @__PURE__ */ new Date()) {
        return res.status(400).json({ message: "\u0422\u043E\u043A\u0435\u043D\u044A\u0442 \u0435 \u0438\u0437\u0442\u0435\u043A\u044A\u043B" });
      }
      await storage.verifyUserEmail(user.id);
      res.json({ message: "\u0418\u043C\u0435\u0439\u043B\u044A\u0442 \u0435 \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0432\u0435\u0440\u0438\u0444\u0438\u0446\u0438\u0440\u0430\u043D!" });
    } catch (error) {
      console.error("Email verification error:", error);
      res.status(500).json({ message: "\u0413\u0440\u0435\u0448\u043A\u0430 \u043F\u0440\u0438 \u0432\u0435\u0440\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u044F" });
    }
  });
  app2.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "\u0418\u043C\u0435\u0439\u043B\u044A\u0442 \u0435 \u0437\u0430\u0434\u044A\u043B\u0436\u0438\u0442\u0435\u043B\u0435\u043D" });
      }
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.json({ message: "\u0410\u043A\u043E \u0438\u043C\u0435\u0439\u043B\u044A\u0442 \u0441\u044A\u0449\u0435\u0441\u0442\u0432\u0443\u0432\u0430, \u0449\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u0435 \u0438\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u0438 \u0437\u0430 \u0432\u044A\u0437\u0441\u0442\u0430\u043D\u043E\u0432\u044F\u0432\u0430\u043D\u0435." });
      }
      const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const tokenExpires = new Date(Date.now() + 60 * 60 * 1e3);
      await storage.setPasswordResetToken(email, resetToken, tokenExpires);
      console.log(`Password Reset URL: ${req.protocol}://${req.get("host")}/reset-password?token=${resetToken}`);
      res.json({ message: "\u0410\u043A\u043E \u0438\u043C\u0435\u0439\u043B\u044A\u0442 \u0441\u044A\u0449\u0435\u0441\u0442\u0432\u0443\u0432\u0430, \u0449\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u0435 \u0438\u043D\u0441\u0442\u0440\u0443\u043A\u0446\u0438\u0438 \u0437\u0430 \u0432\u044A\u0437\u0441\u0442\u0430\u043D\u043E\u0432\u044F\u0432\u0430\u043D\u0435." });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ message: "\u0413\u0440\u0435\u0448\u043A\u0430 \u043F\u0440\u0438 \u0437\u0430\u044F\u0432\u043A\u0430\u0442\u0430 \u0437\u0430 \u0432\u044A\u0437\u0441\u0442\u0430\u043D\u043E\u0432\u044F\u0432\u0430\u043D\u0435" });
    }
  });
  app2.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, password } = req.body;
      if (!token || !password) {
        return res.status(400).json({ message: "\u0422\u043E\u043A\u0435\u043D \u0438 \u043F\u0430\u0440\u043E\u043B\u0430 \u0441\u0430 \u0437\u0430\u0434\u044A\u043B\u0436\u0438\u0442\u0435\u043B\u043D\u0438" });
      }
      if (password.length < 6) {
        return res.status(400).json({ message: "\u041F\u0430\u0440\u043E\u043B\u0430\u0442\u0430 \u0442\u0440\u044F\u0431\u0432\u0430 \u0434\u0430 \u0431\u044A\u0434\u0435 \u043F\u043E\u043D\u0435 6 \u0441\u0438\u043C\u0432\u043E\u043B\u0430" });
      }
      const success = await storage.resetPassword(token, password);
      if (!success) {
        return res.status(400).json({ message: "\u041D\u0435\u0432\u0430\u043B\u0438\u0434\u0435\u043D \u0438\u043B\u0438 \u0438\u0437\u0442\u0435\u043A\u044A\u043B \u0442\u043E\u043A\u0435\u043D \u0437\u0430 \u0432\u044A\u0437\u0441\u0442\u0430\u043D\u043E\u0432\u044F\u0432\u0430\u043D\u0435" });
      }
      res.json({ message: "\u041F\u0430\u0440\u043E\u043B\u0430\u0442\u0430 \u0435 \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u043E\u0431\u043D\u043E\u0432\u0435\u043D\u0430!" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "\u0413\u0440\u0435\u0448\u043A\u0430 \u043F\u0440\u0438 \u043E\u0431\u043D\u043E\u0432\u044F\u0432\u0430\u043D\u0435\u0442\u043E \u043D\u0430 \u043F\u0430\u0440\u043E\u043B\u0430\u0442\u0430" });
    }
  });
  app2.post("/api/create-payment-intent", authenticateUser, async (req, res) => {
    try {
      const { amount } = req.body;
      if (!amount || amount < 50) {
        return res.status(400).json({ message: "Invalid amount" });
      }
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        // Convert to cents
        currency: "usd",
        metadata: {
          userId: req.session.userId
        }
      });
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
      console.error("Payment intent error:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });
  app2.post("/api/chat", authenticateUser, async (req, res) => {
    try {
      const { message, botId } = req.body;
      const responses = [
        "This is a demo response from the AI bot. How can I help you?",
        "Thank you for your question! Here's some demo information.",
        "Interesting! Here's what I think about this topic...",
        "Let me help you with that."
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      setTimeout(() => {
        res.json({
          response: randomResponse,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        });
      }, 1e3 + Math.random() * 2e3);
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use(session({
  secret: "demo-secret-key-for-j&a-ai",
  resave: false,
  saveUninitialized: true,
  cookie: {
    secure: false,
    // Set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1e3
    // 24 hours
  }
}));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
