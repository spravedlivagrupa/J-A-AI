import { type User, type InsertUser, type ChatSession, type InsertChatSession, type ChatMessage, type InsertChatMessage } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByVerificationToken(token: string): Promise<User | undefined>;
  getUserByPasswordResetToken(token: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  verifyUserEmail(userId: string): Promise<void>;
  setPasswordResetToken(email: string, token: string, expires: Date): Promise<User | undefined>;
  resetPassword(token: string, newPassword: string): Promise<boolean>;
  
  // Chat session methods
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  getChatSession(id: string): Promise<ChatSession | undefined>;
  getUserChatSessions(userId: string, limit?: number): Promise<ChatSession[]>;
  setActiveSession(userId: string, sessionId: string): Promise<void>;
  getActiveSession(userId: string): Promise<ChatSession | undefined>;
  
  // Chat message methods
  addMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getSessionMessages(sessionId: string): Promise<ChatMessage[]>;
  
  // Cleanup methods
  cleanupOldSessions(userId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private chatSessions: Map<string, ChatSession>;
  private chatMessages: Map<string, ChatMessage[]>;

  constructor() {
    this.users = new Map();
    this.chatSessions = new Map();
    this.chatMessages = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async getUserByVerificationToken(token: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.emailVerificationToken === token,
    );
  }

  async getUserByPasswordResetToken(token: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.passwordResetToken === token,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async verifyUserEmail(userId: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.isEmailVerified = true;
      user.emailVerificationToken = null;
      user.emailVerificationExpires = null;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async setPasswordResetToken(email: string, token: string, expires: Date): Promise<User | undefined> {
    const user = await this.getUserByEmail(email);
    if (user) {
      user.passwordResetToken = token;
      user.passwordResetExpires = expires;
      user.updatedAt = new Date();
      this.users.set(user.id, user);
      return user;
    }
    return undefined;
  }

  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    const user = await this.getUserByPasswordResetToken(token);
    if (user && user.passwordResetExpires && user.passwordResetExpires > new Date()) {
      user.password = newPassword;
      user.passwordResetToken = null;
      user.passwordResetExpires = null;
      user.updatedAt = new Date();
      this.users.set(user.id, user);
      return true;
    }
    return false;
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = randomUUID();
    const session: ChatSession = {
      ...insertSession,
      id,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    // Set all other sessions as inactive for this user
    Array.from(this.chatSessions.values())
      .filter(s => s.userId === insertSession.userId)
      .forEach(s => s.isActive = false);
    
    this.chatSessions.set(id, session);
    this.chatMessages.set(id, []);
    return session;
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    return this.chatSessions.get(id);
  }

  async getUserChatSessions(userId: string, limit = 3): Promise<ChatSession[]> {
    return Array.from(this.chatSessions.values())
      .filter(session => session.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .slice(0, limit);
  }

  async setActiveSession(userId: string, sessionId: string): Promise<void> {
    // Set all sessions inactive
    Array.from(this.chatSessions.values())
      .filter(s => s.userId === userId)
      .forEach(s => s.isActive = false);
    
    // Set target session active
    const session = this.chatSessions.get(sessionId);
    if (session) {
      session.isActive = true;
      session.updatedAt = new Date();
    }
  }

  async getActiveSession(userId: string): Promise<ChatSession | undefined> {
    return Array.from(this.chatSessions.values())
      .find(session => session.userId === userId && session.isActive);
  }

  async addMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = {
      ...insertMessage,
      id,
      createdAt: new Date(),
    };
    
    const messages = this.chatMessages.get(insertMessage.sessionId) || [];
    messages.push(message);
    this.chatMessages.set(insertMessage.sessionId, messages);
    
    // Update session timestamp
    const session = this.chatSessions.get(insertMessage.sessionId);
    if (session) {
      session.updatedAt = new Date();
    }
    
    return message;
  }

  async getSessionMessages(sessionId: string): Promise<ChatMessage[]> {
    return this.chatMessages.get(sessionId) || [];
  }

  async cleanupOldSessions(userId: string): Promise<void> {
    const sessions = await this.getUserChatSessions(userId, 10);
    
    // Keep only last 3 sessions (approximately 50MB limit)
    const sessionsToKeep = sessions.slice(0, 3);
    const sessionsToDelete = sessions.slice(3);
    
    sessionsToDelete.forEach(session => {
      this.chatSessions.delete(session.id);
      this.chatMessages.delete(session.id);
    });
  }

  // ML Chat Integration Methods
  async saveChatMessage(data: {
    userId: number;
    sessionId: string;
    message: string;
    response: string;
    botType: string;
    timestamp: Date;
  }): Promise<void> {
    // Store ML chat interactions for analytics
    console.log('J&A AI Chat interaction saved:', {
      userId: data.userId,
      sessionId: data.sessionId,
      botType: data.botType,
      messageLength: data.message.length,
      responseLength: data.response.length,
      timestamp: data.timestamp
    });
  }

  async getChatHistory(params: {
    userId: number;
    sessionId?: string;
    limit: number;
  }): Promise<any[]> {
    // Return empty for now, can be implemented with database later
    return [];
  }

  async getChatSessions(userId: number): Promise<any[]> {
    // Return empty for now, can be implemented with database later
    return [];
  }
}

export const storage = new MemStorage();

// Add ML chat functionality interface extension
declare module './storage' {
  interface IStorage {
    saveChatMessage(data: {
      userId: number;
      sessionId: string;
      message: string;
      response: string;
      botType: string;
      timestamp: Date;
    }): Promise<void>;
    
    getChatHistory(params: {
      userId: number;
      sessionId?: string;
      limit: number;
    }): Promise<any[]>;
    
    getChatSessions(userId: number): Promise<any[]>;
  }
}
