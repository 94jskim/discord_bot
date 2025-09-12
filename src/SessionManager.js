class SessionManager {
  constructor(config = {}) {
    this.config = {
      enabled: false,
      max_duration: 3600000, // 1 hour
      max_messages_per_session: 20,
      max_memory_per_user: 1024 * 1024, // 1MB
      cleanup_interval: 300000, // 5 minutes
      ...config
    };
    this.sessions = new Map();
    if (this.config.enabled) {
      this.startCleanupTimer();
    }
  }

  getUserSession(userId) {
    if (!this.config.enabled) return null;
    
    const session = this.sessions.get(userId);
    if (!session) return null;
    
    if (this.isExpired(session)) {
      this.sessions.delete(userId);
      return null;
    }
    
    return session;
  }

  addMessage(userId, question, response) {
    if (!this.config.enabled) return;
    
    let session = this.getUserSession(userId);
    if (!session) {
      session = {
        messages: [],
        createdAt: Date.now(),
        lastActivity: Date.now()
      };
      this.sessions.set(userId, session);
    }
    
    session.messages.push({ question, response, timestamp: Date.now() });
    session.lastActivity = Date.now();
    
    this.compactIfNeeded(userId, session);
  }

  getContext(userId) {
    const session = this.getUserSession(userId);
    if (!session || session.messages.length === 0) return '';
    
    const recentMessages = session.messages.slice(-5);
    return recentMessages.map(msg => 
      `이전 질문: ${msg.question}\n이전 답변: ${msg.response}`
    ).join('\n\n') + '\n\n';
  }

  clearSession(userId) {
    this.sessions.delete(userId);
  }

  isExpired(session) {
    return Date.now() - session.createdAt > this.config.max_duration;
  }

  getSessionSize(session) {
    return JSON.stringify(session).length;
  }

  compactIfNeeded(userId, session) {
    if (session.messages.length > this.config.max_messages_per_session) {
      session.messages = session.messages.slice(-Math.floor(this.config.max_messages_per_session / 2));
    }
    
    if (this.getSessionSize(session) > this.config.max_memory_per_user) {
      const targetSize = Math.floor(this.config.max_memory_per_user * 0.7);
      while (this.getSessionSize(session) > targetSize && session.messages.length > 1) {
        session.messages.shift();
      }
    }
  }

  startCleanupTimer() {
    setInterval(() => {
      for (const [userId, session] of this.sessions) {
        if (this.isExpired(session)) {
          this.sessions.delete(userId);
        }
      }
    }, this.config.cleanup_interval);
  }

  getStats() {
    return {
      totalSessions: this.sessions.size,
      totalMemory: Array.from(this.sessions.values()).reduce((sum, session) => 
        sum + this.getSessionSize(session), 0)
    };
  }
}

module.exports = SessionManager;