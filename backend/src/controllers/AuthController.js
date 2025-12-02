import { AuthService } from '../services/AuthService.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';

export class AuthController {
  static async login(request, reply) {
    try {
      const { username, password } = request.body;
      const ipAddress = request.ip;
      const userAgent = request.headers['user-agent'];

      const user = await AuthService.login(username, password, ipAddress, userAgent);
      const tokens = await AuthService.generateTokens(user, request.server);
      
      // Store refresh token
      await AuthService.storeRefreshToken(user._id.toString(), tokens.refreshToken);

      // Audit log
      await AuditService.log({
        action: 'login',
        entityType: 'user',
        entityId: user._id,
        userId: user._id,
        companyId: user.companyId,
        ipAddress,
        userAgent,
      });

      return reply.send({
        success: true,
        data: {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          user: tokens.user,
        },
      });
    } catch (error) {
      logger.error('Login error:', error);
      return reply.status(401).send({
        error: {
          message: error.message || 'Login failed',
          statusCode: 401,
        },
      });
    }
  }

  static async refreshToken(request, reply) {
    try {
      const { refreshToken } = request.body;
      // TODO: Validate refresh token and generate new access token
      return reply.send({ success: true });
    } catch (error) {
      return reply.status(401).send({
        error: {
          message: 'Invalid refresh token',
          statusCode: 401,
        },
      });
    }
  }

  static async logout(request, reply) {
    try {
      const userId = request.user.id;
      await AuthService.revokeRefreshToken(userId);
      
      await AuditService.log({
        action: 'logout',
        entityType: 'user',
        entityId: userId,
        userId,
        companyId: request.user.companyId,
      });

      return reply.send({ success: true, message: 'Logged out successfully' });
    } catch (error) {
      logger.error('Logout error:', error);
      return reply.status(500).send({
        error: {
          message: 'Logout failed',
          statusCode: 500,
        },
      });
    }
  }

  static async me(request, reply) {
    return reply.send({
      success: true,
      data: request.user,
    });
  }
}

