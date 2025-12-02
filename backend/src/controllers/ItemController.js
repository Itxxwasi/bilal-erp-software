import Item from '../models/Item.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';

export class ItemController {
  static async create(request, reply) {
    try {
      const itemData = { ...request.body, companyId: request.user.companyId };
      const item = await Item.create(itemData);

      await AuditService.log({
        action: 'create',
        entityType: 'item',
        entityId: item._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: item,
      });
    } catch (error) {
      logger.error('Create item error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create item',
          statusCode: 400,
        },
      });
    }
  }

  static async list(request, reply) {
    try {
      const { page = 1, limit = 20, search, categoryId, trackInventory } = request.query;
      const skip = (page - 1) * limit;

      const query = { companyId: request.user.companyId, isActive: true };
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { sku: { $regex: search, $options: 'i' } },
          { barcode: { $regex: search, $options: 'i' } },
        ];
      }
      if (categoryId) query.categoryId = categoryId;
      if (trackInventory !== undefined) query.trackInventory = trackInventory === 'true';

      const [items, total] = await Promise.all([
        Item.find(query)
          .populate('categoryId', 'name')
          .skip(skip)
          .limit(parseInt(limit))
          .sort({ createdAt: -1 }),
        Item.countDocuments(query),
      ]);

      return reply.send({
        success: true,
        data: items,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      logger.error('List items error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch items',
          statusCode: 500,
        },
      });
    }
  }

  static async getById(request, reply) {
    try {
      const item = await Item.findOne({
        _id: request.params.id,
        companyId: request.user.companyId,
      }).populate('categoryId');

      if (!item) {
        return reply.status(404).send({
          error: {
            message: 'Item not found',
            statusCode: 404,
          },
        });
      }

      return reply.send({
        success: true,
        data: item,
      });
    } catch (error) {
      logger.error('Get item error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch item',
          statusCode: 500,
        },
      });
    }
  }

  static async update(request, reply) {
    try {
      const item = await Item.findOneAndUpdate(
        { _id: request.params.id, companyId: request.user.companyId },
        request.body,
        { new: true, runValidators: true }
      );

      if (!item) {
        return reply.status(404).send({
          error: {
            message: 'Item not found',
            statusCode: 404,
          },
        });
      }

      await AuditService.log({
        action: 'update',
        entityType: 'item',
        entityId: item._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: item,
      });
    } catch (error) {
      logger.error('Update item error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to update item',
          statusCode: 400,
        },
      });
    }
  }

  static async delete(request, reply) {
    try {
      const item = await Item.findOneAndUpdate(
        { _id: request.params.id, companyId: request.user.companyId },
        { isActive: false },
        { new: true }
      );

      if (!item) {
        return reply.status(404).send({
          error: {
            message: 'Item not found',
            statusCode: 404,
          },
        });
      }

      await AuditService.log({
        action: 'delete',
        entityType: 'item',
        entityId: item._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        message: 'Item deleted successfully',
      });
    } catch (error) {
      logger.error('Delete item error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to delete item',
          statusCode: 500,
        },
      });
    }
  }

  static async search(request, reply) {
    try {
      const { q, limit = 10 } = request.query;
      if (!q || q.length < 2) {
        return reply.send({
          success: true,
          data: [],
        });
      }

      const items = await Item.find({
        companyId: request.user.companyId,
        isActive: true,
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { sku: { $regex: q, $options: 'i' } },
          { barcode: q },
        ],
      })
        .limit(parseInt(limit))
        .select('_id sku name salePrice unit warehouseStocks');

      return reply.send({
        success: true,
        data: items,
      });
    } catch (error) {
      logger.error('Search items error:', error);
      return reply.status(500).send({
        error: {
          message: 'Search failed',
          statusCode: 500,
        },
      });
    }
  }
}

