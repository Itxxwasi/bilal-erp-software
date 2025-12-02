import ChartOfAccounts from '../models/ChartOfAccounts.js';
import Voucher from '../models/Voucher.js';
import { AccountingService } from '../services/AccountingService.js';
import { getNextSequence } from '../utils/sequence.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';

export class AccountingController {
  // Chart of Accounts
  static async createAccount(request, reply) {
    try {
      const accountData = { ...request.body, companyId: request.user.companyId };
      const account = await ChartOfAccounts.create(accountData);

      await AuditService.log({
        action: 'create',
        entityType: 'chart_of_accounts',
        entityId: account._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: account,
      });
    } catch (error) {
      logger.error('Create account error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create account',
          statusCode: 400,
        },
      });
    }
  }

  static async listAccounts(request, reply) {
    try {
      const { type, isGroup } = request.query;
      const query = { companyId: request.user.companyId };
      if (type) query.type = type;
      if (isGroup !== undefined) query.isGroup = isGroup === 'true';

      const accounts = await ChartOfAccounts.find(query).sort({ code: 1 });
      return reply.send({
        success: true,
        data: accounts,
      });
    } catch (error) {
      logger.error('List accounts error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch accounts',
          statusCode: 500,
        },
      });
    }
  }

  // Vouchers
  static async createVoucher(request, reply) {
    try {
      const { type, date, lines, reference, notes } = request.body;

      // Validate double-entry
      const totalDebit = lines.reduce((sum, l) => sum + (l.debit || 0), 0);
      const totalCredit = lines.reduce((sum, l) => sum + (l.credit || 0), 0);
      if (totalDebit !== totalCredit) {
        return reply.status(400).send({
          error: {
            message: 'Debits must equal credits',
            statusCode: 400,
          },
        });
      }

      const voucherNo = await getNextSequence(
        `voucher_${type}`,
        type.toUpperCase().substring(0, 2),
        new Date(date).getFullYear(),
        request.user.companyId
      );

      const voucher = await Voucher.create({
        voucherNo,
        type,
        date,
        reference,
        lines,
        notes,
        companyId: request.user.companyId,
      });

      await AuditService.log({
        action: 'create',
        entityType: 'voucher',
        entityId: voucher._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.status(201).send({
        success: true,
        data: voucher,
      });
    } catch (error) {
      logger.error('Create voucher error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to create voucher',
          statusCode: 400,
        },
      });
    }
  }

  static async postVoucher(request, reply) {
    try {
      const { voucher, glEntry } = await AccountingService.postVoucher(
        request.params.id,
        request.user.id
      );

      await AuditService.log({
        action: 'post',
        entityType: 'voucher',
        entityId: voucher._id,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({
        success: true,
        data: { voucher, glEntry },
      });
    } catch (error) {
      logger.error('Post voucher error:', error);
      return reply.status(400).send({
        error: {
          message: error.message || 'Failed to post voucher',
          statusCode: 400,
        },
      });
    }
  }

  static async getLedger(request, reply) {
    try {
      const { accountId } = request.params;
      const { fromDate, toDate, page = 1, limit = 50 } = request.query;

      const result = await AccountingService.getLedger(accountId, request.user.companyId, {
        fromDate,
        toDate,
        page: parseInt(page),
        limit: parseInt(limit),
      });

      return reply.send({
        success: true,
        ...result,
      });
    } catch (error) {
      logger.error('Get ledger error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to fetch ledger',
          statusCode: 500,
        },
      });
    }
  }
}

