import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

let isConnected = false;

export const connectDB = async () => {
  if (isConnected) {
    logger.info('MongoDB already connected');
    return;
  }

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/erp_db';
    await mongoose.connect(mongoUri, {
      // MongoDB connection options
    });

    isConnected = true;
    logger.info('MongoDB connected successfully');

    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error:', err);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
      isConnected = false;
    });
  } catch (error) {
    logger.error('MongoDB connection failed:', error.message);
    logger.error('');
    logger.error('═══════════════════════════════════════════════════════');
    logger.error('MongoDB is required for the application to work!');
    logger.error('');
    logger.error('Solutions:');
    logger.error('1. Start local MongoDB: mongod --dbpath "C:\\data\\db"');
    logger.error('2. Use MongoDB Atlas: Update MONGODB_URI in .env');
    logger.error('3. Install MongoDB: https://www.mongodb.com/try/download/community');
    logger.error('═══════════════════════════════════════════════════════');
    logger.error('');
    throw error;
  }
};

export const disconnectDB = async () => {
  if (isConnected) {
    await mongoose.disconnect();
    isConnected = false;
    logger.info('MongoDB disconnected');
  }
};

