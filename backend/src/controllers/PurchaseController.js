import { PurchaseService } from '../services/PurchaseService.js';
import { PurchaseReturnService } from '../services/PurchaseReturnService.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import GRN from '../models/GRN.js';
import PurchaseInvoice from '../models/PurchaseInvoice.js';
import PurchaseReturn from '../models/PurchaseReturn.js';
import { AuditService } from '../services/AuditService.js';
import { emitToCompany, emitNotification } from '../config/socketio.js';
import { logger } from '../utils/logger.js';

export class PurchaseController {
  // Purchase Orders
  static async createPO(request, reply) {
    try {
      const po = await PurchaseService.createPO(
        request.body,
        request.user.id,
        request.user.companyId
      );

      await AuditService.log({
        action: 'create',
        entityType: 'purchase_order',
        entityId: po._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({ success: true, data: po });
    } catch (error) {
      logger.error('Create PO error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to create PO', statusCode: 400 },
      });
    }
  }

  // GRN
  static async createGRN(request, reply) {
    try {
      const grn = await PurchaseService.createGRN(
        request.body,
        request.user.id,
        request.user.companyId
      );

      await AuditService.log({
        action: 'create',
        entityType: 'grn',
        entityId: grn._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({ success: true, data: grn });
    } catch (error) {
      logger.error('Create GRN error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to create GRN', statusCode: 400 },
      });
    }
  }

  static async postGRN(request, reply) {
    try {
      const grn = await PurchaseService.postGRN(
        request.params.id,
        request.user.id
      );

      await AuditService.log({
        action: 'post',
        entityType: 'grn',
        entityId: grn._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({ success: true, data: grn });
    } catch (error) {
      logger.error('Post GRN error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to post GRN', statusCode: 400 },
      });
    }
  }

  // Purchase Invoices
  static async createPurchaseInvoice(request, reply) {
    try {
      const invoice = await PurchaseService.createPurchaseInvoice(
        request.body,
        request.user.id,
        request.user.companyId
      );

      await AuditService.log({
        action: 'create',
        entityType: 'purchase_invoice',
        entityId: invoice._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({ success: true, data: invoice });
    } catch (error) {
      logger.error('Create purchase invoice error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to create invoice', statusCode: 400 },
      });
    }
  }

  static async postPurchaseInvoice(request, reply) {
    try {
      const { invoice, glEntry } = await PurchaseService.postPurchaseInvoice(
        request.params.id,
        request.user.id
      );

      await AuditService.log({
        action: 'post',
        entityType: 'purchase_invoice',
        entityId: invoice._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      // Emit Socket.IO event
      emitToCompany(request.user.companyId, 'invoice:posted', {
        type: 'purchase',
        invoiceId: invoice._id,
        invoiceNo: invoice.invoiceNo,
        amount: invoice.grandTotal,
      });

      emitNotification(request.user.companyId, {
        type: 'info',
        title: 'Purchase Invoice Posted',
        message: `Invoice ${invoice.invoiceNo} has been posted`,
        timestamp: new Date(),
      });

      return reply.send({ success: true, data: { invoice, glEntry } });
    } catch (error) {
      logger.error('Post purchase invoice error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to post invoice', statusCode: 400 },
      });
    }
  }

  // Purchase Returns
  static async createReturn(request, reply) {
    try {
      const returnDoc = await PurchaseReturnService.createReturn(
        request.body,
        request.user.id,
        request.user.companyId
      );

      await AuditService.log({
        action: 'create',
        entityType: 'purchase_return',
        entityId: returnDoc._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: returnDoc,
      });
    } catch (error) {
      logger.error('Create purchase return error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create return',
          statusCode: 400,
        },
      });
    }
  }

  static async listReturns(request, reply) {
    try {
      const { page = 1, limit = 20, status } = request.query;
      const skip = (page - 1) * limit;

      const query = { companyId: request.user.companyId };
      if (status) query.status = status;

      const [returns, total] = await Promise.all([
        PurchaseReturn.find(query)
          .populate('originalInvoiceId', 'invoiceNo')
          .populate('supplierId', 'name code')
          .populate('warehouseId', 'name')
          .skip(skip)
          .limit(parseInt(limit))
          .sort({ date: -1 }),
        PurchaseReturn.countDocuments(query),
      ]);

      return reply.send({
        success: true,
        data: returns,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      logger.error('List purchase returns error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch returns',
          statusCode: 500,
        },
      });
    }
  }

  static async postReturn(request, reply) {
    try {
      const { return: returnDoc, glEntry } = await PurchaseReturnService.postReturn(
        request.params.id,
        request.user.id
      );

      await AuditService.log({
        action: 'post',
        entityType: 'purchase_return',
        entityId: returnDoc._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: { return: returnDoc, glEntry },
      });
    } catch (error) {
      logger.error('Post purchase return error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to post return',
          statusCode: 400,
        },
      });
    }
  }
}

