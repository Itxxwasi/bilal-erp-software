import { PaymentAllocationService } from '../services/PaymentAllocationService.js';
import PaymentAllocation from '../models/PaymentAllocation.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';

export class PaymentAllocationController {
  static async createAllocation(request, reply) {
    try {
      const allocation = await PaymentAllocationService.createAllocation(
        request.body,
        request.user.id,
        request.user.companyId
      );

      await AuditService.log({
        action: 'create',
        entityType: 'payment_allocation',
        entityId: allocation._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: allocation,
      });
    } catch (error) {
      logger.error('Create allocation error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create allocation',
          statusCode: 400,
        },
      });
    }
  }

  static async allocateToInvoices(request, reply) {
    try {
      const { allocations } = request.body;
      const allocation = await PaymentAllocationService.allocateToInvoices(
        request.params.id,
        allocations,
        request.user.id
      );

      await AuditService.log({
        action: 'allocate',
        entityType: 'payment_allocation',
        entityId: allocation._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: allocation,
      });
    } catch (error) {
      logger.error('Allocate to invoices error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to allocate',
          statusCode: 400,
        },
      });
    }
  }

  static async postAllocation(request, reply) {
    try {
      const { allocation, voucher, glEntry } = await PaymentAllocationService.postAllocation(
        request.params.id,
        request.user.id
      );

      await AuditService.log({
        action: 'post',
        entityType: 'payment_allocation',
        entityId: allocation._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: { allocation, voucher, glEntry },
      });
    } catch (error) {
      logger.error('Post allocation error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to post allocation',
          statusCode: 400,
        },
      });
    }
  }

  static async getUnallocatedInvoices(request, reply) {
    try {
      const { contactId, type } = request.query;
      const invoices = await PaymentAllocationService.getUnallocatedInvoices(
        contactId,
        type,
        request.user.companyId
      );

      return reply.send({
        success: true,
        data: invoices,
      });
    } catch (error) {
      logger.error('Get unallocated invoices error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch invoices',
          statusCode: 500,
        },
      });
    }
  }

  static async listAllocations(request, reply) {
    try {
      const { page = 1, limit = 20, type, status, contactId } = request.query;
      const skip = (page - 1) * limit;

      const query = { companyId: request.user.companyId };
      if (type) query.type = type;
      if (status) query.status = status;
      if (contactId) query.contactId = contactId;

      const [allocations, total] = await Promise.all([
        PaymentAllocation.find(query)
          .populate('contactId', 'name code')
          .populate('bankAccountId', 'accountName')
          .populate('voucherId', 'voucherNo')
          .skip(skip)
          .limit(parseInt(limit))
          .sort({ date: -1 }),
        PaymentAllocation.countDocuments(query),
      ]);

      return reply.send({
        success: true,
        data: allocations,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      logger.error('List allocations error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch allocations',
          statusCode: 500,
        },
      });
    }
  }
}

