import BankAccount from '../models/BankAccount.js';
import BankTransaction from '../models/BankTransaction.js';
import { BankService } from '../services/BankService.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';

export class BankController {
  static async createAccount(request, reply) {
    try {
      const account = await BankAccount.create({
        ...request.body,
        companyId: request.user.companyId,
      });

      await AuditService.log({
        action: 'create',
        entityType: 'bank_account',
        entityId: account._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({ success: true, data: account });
    } catch (error) {
      logger.error('Create bank account error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to create account', statusCode: 400 },
      });
    }
  }

  static async listAccounts(request, reply) {
    try {
      const accounts = await BankAccount.find({
        companyId: request.user.companyId,
        isActive: true,
      }).sort({ accountName: 1 });

      return reply.send({ success: true, data: accounts });
    } catch (error) {
      logger.error('List accounts error:', error);
      return reply.status(500).send({
        error: { message: 'Failed to fetch accounts', statusCode: 500 },
      });
    }
  }

  static async importStatement(request, reply) {
    try {
      const { bankAccountId, transactions } = request.body;
      const imported = await BankService.importStatement(
        bankAccountId,
        transactions,
        request.user.companyId
      );

      return reply.send({
        success: true,
        data: { imported: imported.length, transactions: imported },
      });
    } catch (error) {
      logger.error('Import statement error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to import statement', statusCode: 400 },
      });
    }
  }

  static async getReconciliation(request, reply) {
    try {
      const { bankAccountId } = request.params;
      const { fromDate, toDate } = request.query;

      const transactions = await BankService.matchTransactions(
        bankAccountId,
        request.user.companyId,
        { fromDate, toDate }
      );

      return reply.send({ success: true, data: transactions });
    } catch (error) {
      logger.error('Get reconciliation error:', error);
      return reply.status(500).send({
        error: { message: 'Failed to fetch reconciliation', statusCode: 500 },
      });
    }
  }

  static async reconcile(request, reply) {
    try {
      const { bankAccountId } = request.params;
      const { matches } = request.body;

      await BankService.reconcile(
        bankAccountId,
        matches,
        request.user.companyId,
        request.user.id
      );

      await AuditService.log({
        action: 'reconcile',
        entityType: 'bank_account',
        entityId: bankAccountId,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({ success: true, message: 'Reconciled successfully' });
    } catch (error) {
      logger.error('Reconcile error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to reconcile', statusCode: 400 },
      });
    }
  }

  static async transfer(request, reply) {
    try {
      const { fromAccountId, toAccountId, amount, date, description } = request.body;

      const transfer = await BankService.transfer(
        fromAccountId,
        toAccountId,
        amount,
        date,
        description,
        request.user.companyId,
        request.user.id
      );

      await AuditService.log({
        action: 'transfer',
        entityType: 'bank_transfer',
        entityId: transfer._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: transfer,
      });
    } catch (error) {
      logger.error('Bank transfer error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to transfer',
          statusCode: 400,
        },
      });
    }
  }

  // Cheque Management
  static async createCheque(request, reply) {
    try {
      const Cheque = (await import('../models/Cheque.js')).default;
      const cheque = await Cheque.create({
        ...request.body,
        companyId: request.user.companyId,
      });

      await AuditService.log({
        action: 'create',
        entityType: 'cheque',
        entityId: cheque._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: cheque,
      });
    } catch (error) {
      logger.error('Create cheque error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create cheque',
          statusCode: 400,
        },
      });
    }
  }

  static async listCheques(request, reply) {
    try {
      const { page = 1, limit = 20, status, bankAccountId } = request.query;
      const skip = (page - 1) * limit;
      const Cheque = (await import('../models/Cheque.js')).default;

      const query = { companyId: request.user.companyId };
      if (status) query.status = status;
      if (bankAccountId) query.bankAccountId = bankAccountId;

      const [cheques, total] = await Promise.all([
        Cheque.find(query)
          .populate('bankAccountId', 'accountName')
          .skip(skip)
          .limit(parseInt(limit))
          .sort({ chequeDate: -1 }),
        Cheque.countDocuments(query),
      ]);

      return reply.send({
        success: true,
        data: cheques,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      logger.error('List cheques error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch cheques',
          statusCode: 500,
        },
      });
    }
  }

  static async updateChequeStatus(request, reply) {
    try {
      const { status } = request.body;
      const Cheque = (await import('../models/Cheque.js')).default;

      const cheque = await Cheque.findOneAndUpdate(
        {
          _id: request.params.id,
          companyId: request.user.companyId,
        },
        { status, statusUpdatedAt: new Date() },
        { new: true }
      );

      if (!cheque) {
        return reply.status(404).send({
          error: {
            message: 'Cheque not found',
            statusCode: 404,
          },
        });
      }

      await AuditService.log({
        action: 'update',
        entityType: 'cheque',
        entityId: cheque._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: cheque,
      });
    } catch (error) {
      logger.error('Update cheque status error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to update cheque',
          statusCode: 400,
        },
      });
    }
  }
}

