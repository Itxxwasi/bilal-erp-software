import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import dotenv from 'dotenv';
import { connectDB } from './config/database.js';
import { connectRedis } from './config/redis.js';
import { initializeSocketIO } from './config/socketio.js';
import './config/jobs.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './utils/logger.js';

// Load environment variables
dotenv.config();

const app = Fastify({
  logger: true,
  requestIdLogLabel: 'reqId',
  disableRequestLogging: false,
});

// Register plugins
await app.register(helmet);
await app.register(cors, {
  origin: (origin, callback) => {
    const allowedOrigins = [
      'http://localhost:8080',
      'http://127.0.0.1:8080',
      process.env.CORS_ORIGIN
    ].filter(Boolean);
    
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
await app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

// Register JWT plugin
await app.register(import('@fastify/jwt'), {
  secret: process.env.JWT_SECRET || 'your-secret-key',
  sign: {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
});

// Register error handler
app.setErrorHandler(errorHandler);

// Health check route
app.get('/health', async (request, reply) => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// API routes
app.register(import('./routes/v1/index.js'), { prefix: '/api/v1' });

// Start server
const start = async () => {
  try {
    // Connect to MongoDB (required)
    try {
      await connectDB();
      logger.info('MongoDB connected');
    } catch (error) {
      logger.error('');
      logger.error('═══════════════════════════════════════════════════════');
      logger.error('❌ MongoDB connection failed!');
      logger.error('');
      logger.error('MongoDB is REQUIRED for the application to work.');
      logger.error('');
      logger.error('Quick Solutions:');
      logger.error('1. Start MongoDB: mongod --dbpath "C:\\data\\db"');
      logger.error('2. Use MongoDB Atlas: Update MONGODB_URI in .env');
      logger.error('3. Check if MongoDB service is running');
      logger.error('');
      logger.error('MongoDB Atlas (Free): https://www.mongodb.com/cloud/atlas');
      logger.error('═══════════════════════════════════════════════════════');
      logger.error('');
      process.exit(1);
    }

    // Connect to Redis (optional - server will continue without it)
    try {
      const redis = await connectRedis();
      if (redis) {
        logger.info('✅ Redis connected');
      } else {
        logger.warn('⚠️  Redis not available - server will continue without Redis');
        logger.warn('   Note: Caching, job queues, and sessions will not work');
      }
    } catch (error) {
      logger.warn('⚠️  Redis connection failed - server will continue without Redis');
      logger.warn('   Note: Caching, job queues, and sessions will not work');
    }

    const port = process.env.PORT || 5000;
    
    // Start the server and get the address
    const address = await app.listen({ port, host: '0.0.0.0' });
    logger.info('');
    logger.info('═══════════════════════════════════════════════════════');
    logger.info(`✅ Server listening on port ${port}`);
    logger.info(`✅ API available at: http://localhost:${port}/api/v1`);
    logger.info(`✅ Health check: http://localhost:${port}/health`);
    logger.info('═══════════════════════════════════════════════════════');
    logger.info('');

    // Initialize Socket.IO after server is listening
    // Fastify exposes the server instance after listen()
    // In Fastify, we need to access the underlying Node.js HTTP server
    try {
      // Wait a tiny bit to ensure server is fully ready
      await new Promise(resolve => setImmediate(resolve));
      
      const server = app.server;
      logger.info(`Server instance type: ${typeof server}, value: ${server ? 'exists' : 'null/undefined'}`);
      
      if (server) {
        const socketIO = initializeSocketIO(server);
        if (socketIO) {
          logger.info('✅ Socket.IO initialized successfully');
        } else {
          logger.error('❌ Socket.IO initialization returned null');
        }
      } else {
        logger.error('❌ app.server is not available');
        logger.error('   This might be a Fastify version issue. Socket.IO will not work.');
        logger.error('   The HTTP API will continue to function normally.');
      }
    } catch (socketError) {
      logger.error('❌ Socket.IO initialization error:', socketError.message);
      logger.error('   Stack:', socketError.stack);
      logger.warn('⚠️  WebSocket connections will not work, but HTTP API will continue to function');
    }
  } catch (err) {
    logger.error('');
    logger.error('❌ Server startup failed:', err.message);
    logger.error('');
    process.exit(1);
  }
};

start();

