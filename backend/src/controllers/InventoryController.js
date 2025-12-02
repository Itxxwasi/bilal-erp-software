import StockTransfer from '../models/StockTransfer.js';
import StockAdjustment from '../models/StockAdjustment.js';
import { InventoryService } from '../services/InventoryService.js';
import { AccountingService } from '../services/AccountingService.js';
import { getNextSequence } from '../utils/sequence.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';

export class InventoryController {
  // Stock Transfer
  static async createTransfer(request, reply) {
    try {
      const { date, fromWarehouseId, toWarehouseId, lines } = request.body;
      const transferNo = await getNextSequence(
        'stock_transfer',
        'ST',
        new Date(date).getFullYear(),
        request.user.companyId
      );

      const transfer = await StockTransfer.create({
        transferNo,
        date,
        fromWarehouseId,
        toWarehouseId,
        lines,
        companyId: request.user.companyId,
      });

      await AuditService.log({
        action: 'create',
        entityType: 'stock_transfer',
        entityId: transfer._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({ success: true, data: transfer });
    } catch (error) {
      logger.error('Create transfer error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to create transfer', statusCode: 400 },
      });
    }
  }

  static async completeTransfer(request, reply) {
    try {
      const transfer = await StockTransfer.findById(request.params.id);
      if (!transfer) {
        return reply.status(404).send({
          error: { message: 'Transfer not found', statusCode: 404 },
        });
      }

      // Move stock
      for (const line of transfer.lines) {
        // Decrease from source
        await InventoryService.updateStock(
          line.itemId,
          transfer.fromWarehouseId,
          -line.qty,
          transfer.companyId
        );
        // Increase at destination
        await InventoryService.updateStock(
          line.itemId,
          transfer.toWarehouseId,
          line.qty,
          transfer.companyId
        );
      }

      transfer.status = 'completed';
      transfer.completedAt = new Date();
      transfer.completedBy = request.user.id;
      await transfer.save();

      await AuditService.log({
        action: 'complete',
        entityType: 'stock_transfer',
        entityId: transfer._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({ success: true, data: transfer });
    } catch (error) {
      logger.error('Complete transfer error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to complete transfer', statusCode: 400 },
      });
    }
  }

  // Stock Adjustment
  static async createAdjustment(request, reply) {
    try {
      const { date, adjustmentType, lines, notes } = request.body;
      const adjustmentNo = await getNextSequence(
        'stock_adjustment',
        'SA',
        new Date(date).getFullYear(),
        request.user.companyId
      );

      const adjustment = await StockAdjustment.create({
        adjustmentNo,
        date,
        adjustmentType,
        lines,
        notes,
        companyId: request.user.companyId,
      });

      await AuditService.log({
        action: 'create',
        entityType: 'stock_adjustment',
        entityId: adjustment._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({ success: true, data: adjustment });
    } catch (error) {
      logger.error('Create adjustment error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to create adjustment', statusCode: 400 },
      });
    }
  }

  static async postAdjustment(request, reply) {
    try {
      const adjustment = await StockAdjustment.findById(request.params.id);
      if (!adjustment) {
        return reply.status(404).send({
          error: { message: 'Adjustment not found', statusCode: 404 },
        });
      }

      // Update stock
      for (const line of adjustment.lines) {
        await InventoryService.updateStock(
          line.itemId,
          line.warehouseId,
          line.qtyDifference,
          adjustment.companyId
        );
      }

      // Post to GL if needed (for inventory value adjustments)
      // TODO: Implement GL posting for adjustments

      adjustment.status = 'posted';
      adjustment.postedAt = new Date();
      adjustment.postedBy = request.user.id;
      await adjustment.save();

      await AuditService.log({
        action: 'post',
        entityType: 'stock_adjustment',
        entityId: adjustment._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({ success: true, data: adjustment });
    } catch (error) {
      logger.error('Post adjustment error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to post adjustment', statusCode: 400 },
      });
    }
  }
}

