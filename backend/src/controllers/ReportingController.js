import { ReportingService } from '../services/ReportingService.js';
import { logger } from '../utils/logger.js';

export class ReportingController {
  static async getTrialBalance(request, reply) {
    try {
      const { fromDate, toDate, includeZeroBalances } = request.query;
      const data = await ReportingService.getTrialBalance(request.user.companyId, {
        fromDate,
        toDate,
        includeZeroBalances: includeZeroBalances === 'true',
      });

      return reply.send({ success: true, data });
    } catch (error) {
      logger.error('Get trial balance error:', error);
      return reply.status(500).send({
        error: { message: 'Failed to generate trial balance', statusCode: 500 },
      });
    }
  }

  static async getProfitAndLoss(request, reply) {
    try {
      const { fromDate, toDate } = request.query;
      const data = await ReportingService.getProfitAndLoss(request.user.companyId, {
        fromDate,
        toDate,
      });

      return reply.send({ success: true, data });
    } catch (error) {
      logger.error('Get P&L error:', error);
      return reply.status(500).send({
        error: { message: 'Failed to generate P&L', statusCode: 500 },
      });
    }
  }

  static async getBalanceSheet(request, reply) {
    try {
      const { asOfDate } = request.query;
      const data = await ReportingService.getBalanceSheet(request.user.companyId, {
        asOfDate,
      });

      return reply.send({ success: true, data });
    } catch (error) {
      logger.error('Get balance sheet error:', error);
      return reply.status(500).send({
        error: { message: 'Failed to generate balance sheet', statusCode: 500 },
      });
    }
  }

  static async getSalesReport(request, reply) {
    try {
      const { fromDate, toDate, customerId } = request.query;
      const data = await ReportingService.getSalesReport(request.user.companyId, {
        fromDate,
        toDate,
        customerId,
      });

      return reply.send({ success: true, data });
    } catch (error) {
      logger.error('Get sales report error:', error);
      return reply.status(500).send({
        error: { message: 'Failed to generate sales report', statusCode: 500 },
      });
    }
  }

  static async getPurchaseReport(request, reply) {
    try {
      const { fromDate, toDate, supplierId } = request.query;
      const data = await ReportingService.getPurchaseReport(request.user.companyId, {
        fromDate,
        toDate,
        supplierId,
      });

      return reply.send({ success: true, data });
    } catch (error) {
      logger.error('Get purchase report error:', error);
      return reply.status(500).send({
        error: { message: 'Failed to generate purchase report', statusCode: 500 },
      });
    }
  }

  static async getAgingReceivables(request, reply) {
    try {
      const { asOfDate } = request.query;
      const data = await ReportingService.getAgingReceivables(request.user.companyId, {
        asOfDate,
      });

      return reply.send({ success: true, data });
    } catch (error) {
      logger.error('Get aging receivables error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to generate aging receivables',
          statusCode: 500,
        },
      });
    }
  }

  static async getAgingPayables(request, reply) {
    try {
      const { asOfDate } = request.query;
      const data = await ReportingService.getAgingPayables(request.user.companyId, {
        asOfDate,
      });

      return reply.send({ success: true, data });
    } catch (error) {
      logger.error('Get aging payables error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to generate aging payables',
          statusCode: 500,
        },
      });
    }
  }

  static async getCashFlow(request, reply) {
    try {
      const { fromDate, toDate } = request.query;
      const data = await ReportingService.getCashFlow(request.user.companyId, {
        fromDate,
        toDate,
      });

      return reply.send({ success: true, data });
    } catch (error) {
      logger.error('Get cash flow error:', error);
      return reply.status(500).send({
        error: {
          message: 'Failed to generate cash flow',
          statusCode: 500,
        },
      });
    }
  }
}

