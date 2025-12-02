import User from '../models/User.js';
import Role from '../models/Role.js';
import Company from '../models/Company.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';
import bcrypt from 'bcrypt';

export class AdminController {
  // Users
  static async createUser(request, reply) {
    try {
      const { password, ...userData } = request.body;
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await User.create({
        ...userData,
        password: hashedPassword,
        companyId: request.user.companyId,
      });

      await AuditService.log({
        action: 'create',
        entityType: 'user',
        entityId: user._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      // Remove password from response
      user.password = undefined;
      return reply.status(201).send({
        success: true,
        data: user,
      });
    } catch (error) {
      logger.error('Create user error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create user',
          statusCode: 400,
        },
      });
    }
  }

  static async listUsers(request, reply) {
    try {
      const { page = 1, limit = 20 } = request.query;
      const skip = (page - 1) * limit;

      const [users, total] = await Promise.all([
        User.find({ companyId: request.user.companyId })
          .select('-password')
          .populate('roleId', 'name')
          .skip(skip)
          .limit(parseInt(limit))
          .sort({ createdAt: -1 }),
        User.countDocuments({ companyId: request.user.companyId }),
      ]);

      return reply.send({
        success: true,
        data: users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      logger.error('List users error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch users',
          statusCode: 500,
        },
      });
    }
  }

  static async updateUser(request, reply) {
    try {
      const { password, ...updateData } = request.body;
      const user = await User.findOne({
        _id: request.params.id,
        companyId: request.user.companyId,
      });

      if (!user) {
        return reply.status(404).send({
          error: {
            message: 'User not found',
            statusCode: 404,
          },
        });
      }

      if (password) {
        updateData.password = await bcrypt.hash(password, 10);
      }

      Object.assign(user, updateData);
      await user.save();

      await AuditService.log({
        action: 'update',
        entityType: 'user',
        entityId: user._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      user.password = undefined;
      return reply.send({
        success: true,
        data: user,
      });
    } catch (error) {
      logger.error('Update user error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to update user',
          statusCode: 400,
        },
      });
    }
  }

  static async deleteUser(request, reply) {
    try {
      const user = await User.findOne({
        _id: request.params.id,
        companyId: request.user.companyId,
      });

      if (!user) {
        return reply.status(404).send({
          error: {
            message: 'User not found',
            statusCode: 404,
          },
        });
      }

      await user.deleteOne();

      await AuditService.log({
        action: 'delete',
        entityType: 'user',
        entityId: user._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      logger.error('Delete user error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to delete user',
          statusCode: 400,
        },
      });
    }
  }

  // Roles
  static async createRole(request, reply) {
    try {
      const role = await Role.create({
        ...request.body,
        companyId: request.user.companyId,
      });

      await AuditService.log({
        action: 'create',
        entityType: 'role',
        entityId: role._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: role,
      });
    } catch (error) {
      logger.error('Create role error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create role',
          statusCode: 400,
        },
      });
    }
  }

  static async listRoles(request, reply) {
    try {
      const roles = await Role.find({ companyId: request.user.companyId })
        .sort({ name: 1 });

      return reply.send({
        success: true,
        data: roles,
      });
    } catch (error) {
      logger.error('List roles error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch roles',
          statusCode: 500,
        },
      });
    }
  }

  static async updateRole(request, reply) {
    try {
      const role = await Role.findOne({
        _id: request.params.id,
        companyId: request.user.companyId,
      });

      if (!role) {
        return reply.status(404).send({
          error: {
            message: 'Role not found',
            statusCode: 404,
          },
        });
      }

      Object.assign(role, request.body);
      await role.save();

      await AuditService.log({
        action: 'update',
        entityType: 'role',
        entityId: role._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: role,
      });
    } catch (error) {
      logger.error('Update role error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to update role',
          statusCode: 400,
        },
      });
    }
  }

  // Settings
  static async getCompanySettings(request, reply) {
    try {
      const company = await Company.findOne({ _id: request.user.companyId });
      if (!company) {
        return reply.status(404).send({
          error: {
            message: 'Company not found',
            statusCode: 404,
          },
        });
      }

      return reply.send({
        success: true,
        data: company,
      });
    } catch (error) {
      logger.error('Get company settings error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch company settings',
          statusCode: 500,
        },
      });
    }
  }

  static async updateCompanySettings(request, reply) {
    try {
      const company = await Company.findOne({ _id: request.user.companyId });
      if (!company) {
        return reply.status(404).send({
          error: {
            message: 'Company not found',
            statusCode: 404,
          },
        });
      }

      Object.assign(company, request.body);
      await company.save();

      await AuditService.log({
        action: 'update',
        entityType: 'company',
        entityId: company._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: company,
      });
    } catch (error) {
      logger.error('Update company settings error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to update company settings',
          statusCode: 400,
        },
      });
    }
  }
}

