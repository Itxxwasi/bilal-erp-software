import Category from '../models/Category.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';

export class CategoryController {
  static async create(request, reply) {
    try {
      const category = await Category.create({
        ...request.body,
        companyId: request.user.companyId,
      });

      await AuditService.log({
        action: 'create',
        entityType: 'category',
        entityId: category._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: category,
      });
    } catch (error) {
      logger.error('Create category error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create category',
          statusCode: 400,
        },
      });
    }
  }

  static async list(request, reply) {
    try {
      const categories = await Category.find({
        companyId: request.user.companyId,
        isActive: true,
      }).sort({ name: 1 });

      return reply.send({
        success: true,
        data: categories,
      });
    } catch (error) {
      logger.error('List categories error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch categories',
          statusCode: 500,
        },
      });
    }
  }

  static async update(request, reply) {
    try {
      const category = await Category.findOneAndUpdate(
        { _id: request.params.id, companyId: request.user.companyId },
        request.body,
        { new: true, runValidators: true }
      );

      if (!category) {
        return reply.status(404).send({
          error: {
            message: 'Category not found',
            statusCode: 404,
          },
        });
      }

      await AuditService.log({
        action: 'update',
        entityType: 'category',
        entityId: category._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: category,
      });
    } catch (error) {
      logger.error('Update category error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to update category',
          statusCode: 400,
        },
      });
    }
  }

  static async delete(request, reply) {
    try {
      const category = await Category.findOneAndUpdate(
        { _id: request.params.id, companyId: request.user.companyId },
        { isActive: false },
        { new: true }
      );

      if (!category) {
        return reply.status(404).send({
          error: {
            message: 'Category not found',
            statusCode: 404,
          },
        });
      }

      await AuditService.log({
        action: 'delete',
        entityType: 'category',
        entityId: category._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        message: 'Category deleted successfully',
      });
    } catch (error) {
      logger.error('Delete category error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to delete category',
          statusCode: 500,
        },
      });
    }
  }
}

