import SalesInvoice from '../models/SalesInvoice.js';
import SalesReturn from '../models/SalesReturn.js';
import { SalesService } from '../services/SalesService.js';
import { SalesReturnService } from '../services/SalesReturnService.js';
import { AuditService } from '../services/AuditService.js';
import { emitToCompany, emitNotification } from '../config/socketio.js';
import { logger } from '../utils/logger.js';

export class SalesController {
  static async createInvoice(request, reply) {
    try {
      const invoice = await SalesService.createInvoice(
        request.body,
        request.user.id,
        request.user.companyId
      );

      await AuditService.log({
        action: 'create',
        entityType: 'sales_invoice',
        entityId: invoice._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: invoice,
      });
    } catch (error) {
      logger.error('Create invoice error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create invoice',
          statusCode: 400,
        },
      });
    }
  }

  static async listInvoices(request, reply) {
    try {
      const { page = 1, limit = 20, status, customerId, fromDate, toDate } = request.query;
      const skip = (page - 1) * limit;

      const query = { companyId: request.user.companyId };
      if (status) query.status = status;
      if (customerId) query.customerId = customerId;
      if (fromDate || toDate) {
        query.date = {};
        if (fromDate) query.date.$gte = new Date(fromDate);
        if (toDate) query.date.$lte = new Date(toDate);
      }

      const [invoices, total] = await Promise.all([
        SalesInvoice.find(query)
          .populate('customerId', 'name code')
          .populate('warehouseId', 'name')
          .skip(skip)
          .limit(parseInt(limit))
          .sort({ date: -1 }),
        SalesInvoice.countDocuments(query),
      ]);

      return reply.send({
        success: true,
        data: invoices,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      logger.error('List invoices error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch invoices',
          statusCode: 500,
        },
      });
    }
  }

  static async getInvoice(request, reply) {
    try {
      const invoice = await SalesInvoice.findOne({
        _id: request.params.id,
        companyId: request.user.companyId,
      })
        .populate('customerId')
        .populate('warehouseId')
        .populate('lines.itemId');

      if (!invoice) {
        return reply.status(404).send({
          error: {
            message: 'Invoice not found',
            statusCode: 404,
          },
        });
      }

      return reply.send({
        success: true,
        data: invoice,
      });
    } catch (error) {
      logger.error('Get invoice error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch invoice',
          statusCode: 500,
        },
      });
    }
  }

  static async postInvoice(request, reply) {
    try {
      const { invoice, glEntry } = await SalesService.postInvoice(
        request.params.id,
        request.user.id
      );

      await AuditService.log({
        action: 'post',
        entityType: 'sales_invoice',
        entityId: invoice._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      // Emit Socket.IO event
      emitToCompany(request.user.companyId, 'invoice:posted', {
        type: 'sales',
        invoiceId: invoice._id,
        invoiceNo: invoice.invoiceNo,
        amount: invoice.grandTotal,
      });

      emitNotification(request.user.companyId, {
        type: 'success',
        title: 'Sales Invoice Posted',
        message: `Invoice ${invoice.invoiceNo} has been posted`,
        timestamp: new Date(),
      });

      return reply.send({
        success: true,
        data: { invoice, glEntry },
      });
    } catch (error) {
      logger.error('Post invoice error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to post invoice',
          statusCode: 400,
        },
      });
    }
  }

  static async updateInvoice(request, reply) {
    try {
      const invoice = await SalesInvoice.findOne({
        _id: request.params.id,
        companyId: request.user.companyId,
        status: 'draft',
      });

      if (!invoice) {
        return reply.status(404).send({
          error: {
            message: 'Draft invoice not found',
            statusCode: 404,
          },
        });
      }

      Object.assign(invoice, request.body);
      await invoice.save();

      await AuditService.log({
        action: 'update',
        entityType: 'sales_invoice',
        entityId: invoice._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: invoice,
      });
    } catch (error) {
      logger.error('Update invoice error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to update invoice',
          statusCode: 400,
        },
      });
    }
  }

  static async createReturn(request, reply) {
    try {
      const returnDoc = await SalesReturnService.createReturn(
        request.body,
        request.user.id,
        request.user.companyId
      );

      await AuditService.log({
        action: 'create',
        entityType: 'sales_return',
        entityId: returnDoc._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: returnDoc,
      });
    } catch (error) {
      logger.error('Create return error:', error);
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
        SalesReturn.find(query)
          .populate('originalInvoiceId', 'invoiceNo')
          .populate('customerId', 'name code')
          .populate('warehouseId', 'name')
          .skip(skip)
          .limit(parseInt(limit))
          .sort({ date: -1 }),
        SalesReturn.countDocuments(query),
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
      logger.error('List returns error:', error);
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
      const { return: returnDoc, glEntry } = await SalesReturnService.postReturn(
        request.params.id,
        request.user.id
      );

      await AuditService.log({
        action: 'post',
        entityType: 'sales_return',
        entityId: returnDoc._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: { return: returnDoc, glEntry },
      });
    } catch (error) {
      logger.error('Post return error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to post return',
          statusCode: 400,
        },
      });
    }
  }
}

