import PriceList from '../models/PriceList.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';

export class PriceListController {
  static async create(request, reply) {
    try {
      const priceList = await PriceList.create({
        ...request.body,
        companyId: request.user.companyId,
      });

      await AuditService.log({
        action: 'create',
        entityType: 'price_list',
        entityId: priceList._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: priceList,
      });
    } catch (error) {
      logger.error('Create price list error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create price list',
          statusCode: 400,
        },
      });
    }
  }

  static async list(request, reply) {
    try {
      const priceLists = await PriceList.find({
        companyId: request.user.companyId,
        isActive: true,
      })
        .populate('items.itemId', 'name sku')
        .sort({ name: 1 });

      return reply.send({
        success: true,
        data: priceLists,
      });
    } catch (error) {
      logger.error('List price lists error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch price lists',
          statusCode: 500,
        },
      });
    }
  }

  static async getById(request, reply) {
    try {
      const priceList = await PriceList.findOne({
        _id: request.params.id,
        companyId: request.user.companyId,
      }).populate('items.itemId');

      if (!priceList) {
        return reply.status(404).send({
          error: {
            message: 'Price list not found',
            statusCode: 404,
          },
        });
      }

      return reply.send({
        success: true,
        data: priceList,
      });
    } catch (error) {
      logger.error('Get price list error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch price list',
          statusCode: 500,
        },
      });
    }
  }

  static async update(request, reply) {
    try {
      const priceList = await PriceList.findOneAndUpdate(
        { _id: request.params.id, companyId: request.user.companyId },
        request.body,
        { new: true, runValidators: true }
      );

      if (!priceList) {
        return reply.status(404).send({
          error: {
            message: 'Price list not found',
            statusCode: 404,
          },
        });
      }

      await AuditService.log({
        action: 'update',
        entityType: 'price_list',
        entityId: priceList._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: priceList,
      });
    } catch (error) {
      logger.error('Update price list error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to update price list',
          statusCode: 400,
        },
      });
    }
  }

  static async delete(request, reply) {
    try {
      const priceList = await PriceList.findOneAndUpdate(
        { _id: request.params.id, companyId: request.user.companyId },
        { isActive: false },
        { new: true }
      );

      if (!priceList) {
        return reply.status(404).send({
          error: {
            message: 'Price list not found',
            statusCode: 404,
          },
        });
      }

      await AuditService.log({
        action: 'delete',
        entityType: 'price_list',
        entityId: priceList._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        message: 'Price list deleted successfully',
      });
    } catch (error) {
      logger.error('Delete price list error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to delete price list',
          statusCode: 500,
        },
      });
    }
  }
}

