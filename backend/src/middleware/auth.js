import { logger } from '../utils/logger.js';
import User from '../models/User.js';

export const authenticate = async (request, reply) => {
  try {
    await request.jwtVerify();
    
    // Attach user to request
    const userId = request.user.id;
    const user = await User.findById(userId).populate('roleId');
    
    if (!user || !user.isActive) {
      return reply.status(401).send({ 
        error: { message: 'User not found or inactive', statusCode: 401 } 
      });
    }

    request.user = {
      id: user._id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.roleId,
      companyId: user.companyId,
    };
  } catch (err) {
    reply.status(401).send({ error: { message: 'Unauthorized', statusCode: 401 } });
  }
};

export const authorize = (requiredPermissions = []) => {
  return async (request, reply) => {
    if (requiredPermissions.length === 0) return;

    const userRole = request.user.role;
    if (!userRole || !userRole.permissions) {
      return reply.status(403).send({ 
        error: { message: 'Insufficient permissions', statusCode: 403 } 
      });
    }

    // Check if user has required permissions
    // This is a simplified check - can be enhanced
    const hasPermission = requiredPermissions.some(perm => {
      const [module, action] = perm.split(':');
      return userRole.permissions.some(p => 
        p.module === module && p.actions.includes(action)
      );
    });

    if (!hasPermission) {
      return reply.status(403).send({ 
        error: { message: 'Insufficient permissions', statusCode: 403 } 
      });
    }
  };
};

