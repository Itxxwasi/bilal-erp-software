import { AuthController } from '../../controllers/AuthController.js';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../utils/validation.js';
import { z } from 'zod';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export default async function authRoutes(fastify, options) {
  // JWT plugin should be registered at app level, but we can verify it's available
  if (!fastify.jwt) {
    await fastify.register(import('@fastify/jwt'), {
      secret: process.env.JWT_SECRET || 'your-secret-key',
      sign: {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      },
    });
  }

  // Login
  fastify.post('/login', {
    preValidation: validate(loginSchema),
  }, AuthController.login);

  // Refresh token
  fastify.post('/refresh', AuthController.refreshToken);

  // Logout (requires auth)
  fastify.post('/logout', {
    preHandler: [authenticate],
  }, AuthController.logout);

  // Get current user
  fastify.get('/me', {
    preHandler: [authenticate],
  }, AuthController.me);
}

