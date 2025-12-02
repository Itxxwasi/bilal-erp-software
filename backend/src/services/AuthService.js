import User from '../models/User.js';
import { getRedisClient } from '../config/redis.js';
import { logger } from '../utils/logger.js';

export class AuthService {
  static async login(username, password, ipAddress = null, userAgent = null) {
    // Username is stored in lowercase, so normalize the input
    const normalizedUsername = username.toLowerCase().trim();
    const user = await User.findOne({ username: normalizedUsername, isActive: true }).populate('roleId').select('+password');
    
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    return user;
  }

  static async generateTokens(user, fastify) {
    const payload = {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      roleId: user.roleId?._id?.toString(),
      companyId: user.companyId.toString(),
    };

    const accessToken = fastify.jwt.sign(payload, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });

    const refreshToken = fastify.jwt.sign(payload, {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.roleId,
        companyId: user.companyId,
      },
    };
  }

  static async storeRefreshToken(userId, refreshToken) {
    const redis = getRedisClient();
    if (!redis) {
      logger.warn('Redis not available - refresh token not stored');
      return;
    }
    const key = `refresh_token:${userId}`;
    // Store for 30 days
    await redis.setEx(key, 30 * 24 * 60 * 60, refreshToken);
  }

  static async getRefreshToken(userId) {
    const redis = getRedisClient();
    if (!redis) {
      return null;
    }
    const key = `refresh_token:${userId}`;
    return await redis.get(key);
  }

  static async revokeRefreshToken(userId) {
    const redis = getRedisClient();
    if (!redis) {
      return;
    }
    const key = `refresh_token:${userId}`;
    await redis.del(key);
  }

  static async validateRefreshToken(userId, token) {
    const storedToken = await this.getRefreshToken(userId);
    return storedToken === token;
  }
}

