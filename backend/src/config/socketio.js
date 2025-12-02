import { Server } from 'socket.io';
import { logger } from '../utils/logger.js';

let io = null;

export const initializeSocketIO = (server) => {
  if (!server) {
    logger.error('❌ Cannot initialize Socket.IO: server instance is null or undefined');
    return null;
  }

  const allowedOrigins = [
    'http://localhost:8080',
    'http://127.0.0.1:8080',
    process.env.CORS_ORIGIN
  ].filter(Boolean);

  logger.info(`Initializing Socket.IO with allowed origins: ${allowedOrigins.join(', ')}`);

  try {
    io = new Server(server, {
      cors: {
        origin: allowedOrigins,
        methods: ['GET', 'POST'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
      allowEIO3: true, // Allow Engine.IO v3 clients
    });

    logger.info('✅ Socket.IO Server created successfully');
  } catch (error) {
    logger.error('❌ Failed to create Socket.IO server:', error);
    return null;
  }

  // Authentication middleware (lenient for now - can be made stricter later)
  io.use(async (socket, next) => {
    try {
      // Extract token from handshake auth or query
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      
      if (token) {
        // Store token for later verification if needed
        // For now, we'll allow connection with token (can verify JWT later)
        socket.data.token = token;
        socket.data.userId = token; // Temporary - should decode JWT
        socket.data.companyId = socket.handshake.auth?.companyId;
        logger.info(`Socket connection with token: ${socket.id}`);
      } else {
        // Allow connection without token for now (can be made stricter)
        logger.warn(`Socket connection without token: ${socket.id}`);
      }
      
      next();
    } catch (error) {
      logger.error('Socket authentication error:', error);
      // Allow connection even if auth fails (for development)
      // In production, you might want to reject: next(new Error('Authentication error'));
      next();
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);
    
    // Join company room for scoped updates
    if (socket.data.companyId) {
      socket.join(`company:${socket.data.companyId}`);
    }

    // Join user-specific room
    if (socket.data.userId) {
      socket.join(`user:${socket.data.userId}`);
    }

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });

    // Subscribe to dashboard updates
    socket.on('subscribe:dashboard', () => {
      socket.join('dashboard');
    });

    // Subscribe to notifications
    socket.on('subscribe:notifications', () => {
      socket.join('notifications');
    });
  });

  return io;
};

export const getSocketIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized. Call initializeSocketIO() first.');
  }
  return io;
};

// Helper functions to emit events
export const emitToCompany = (companyId, event, data) => {
  if (io) {
    io.to(`company:${companyId}`).emit(event, data);
  }
};

export const emitToUser = (userId, event, data) => {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
};

export const emitToDashboard = (event, data) => {
  if (io) {
    io.to('dashboard').emit(event, data);
  }
};

export const emitNotification = (companyId, notification) => {
  if (io) {
    io.to(`company:${companyId}`).emit('notification', notification);
  }
};

