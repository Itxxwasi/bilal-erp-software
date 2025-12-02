import Warehouse from '../models/Warehouse.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';

export class WarehouseController {
  static async create(request, reply) {
    try {
      const warehouseData = { ...request.body, companyId: request.user.companyId };
      const warehouse = await Warehouse.create(warehouseData);

      await AuditService.log({
        action: 'create',
        entityType: 'warehouse',
        entityId: warehouse._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: warehouse,
      });
    } catch (error) {
      logger.error('Create warehouse error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create warehouse',
          statusCode: 400,
        },
      });
    }
  }

  static async list(request, reply) {
    try {
      const warehouses = await Warehouse.find({
        companyId: request.user.companyId,
      }).populate('managerId', 'firstName lastName').sort({ name: 1 });

      return reply.send({
        success: true,
        data: warehouses,
      });
    } catch (error) {
      logger.error('List warehouses error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch warehouses',
          statusCode: 500,
        },
      });
    }
  }

  static async getById(request, reply) {
    try {
      const warehouse = await Warehouse.findOne({
        _id: request.params.id,
        companyId: request.user.companyId,
      }).populate('managerId');

      if (!warehouse) {
        return reply.status(404).send({
          error: {
            message: 'Warehouse not found',
            statusCode: 404,
          },
        });
      }

      return reply.send({
        success: true,
        data: warehouse,
      });
    } catch (error) {
      logger.error('Get warehouse error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch warehouse',
          statusCode: 500,
        },
      });
    }
  }

  static async update(request, reply) {
    try {
      const warehouse = await Warehouse.findOneAndUpdate(
        { _id: request.params.id, companyId: request.user.companyId },
        request.body,
        { new: true, runValidators: true }
      );

      if (!warehouse) {
        return reply.status(404).send({
          error: {
            message: 'Warehouse not found',
            statusCode: 404,
          },
        });
      }

      await AuditService.log({
        action: 'update',
        entityType: 'warehouse',
        entityId: warehouse._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: warehouse,
      });
    } catch (error) {
      logger.error('Update warehouse error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to update warehouse',
          statusCode: 400,
        },
      });
    }
  }
}

