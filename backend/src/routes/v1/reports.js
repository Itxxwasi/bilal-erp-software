import { ReportingController } from '../../controllers/ReportingController.js';
import { authenticate } from '../../middleware/auth.js';

export default async function reportRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.get('/trial-balance', ReportingController.getTrialBalance);
  fastify.get('/profit-loss', ReportingController.getProfitAndLoss);
  fastify.get('/balance-sheet', ReportingController.getBalanceSheet);
  fastify.get('/sales', ReportingController.getSalesReport);
  fastify.get('/purchase', ReportingController.getPurchaseReport);
  fastify.get('/aging/receivables', ReportingController.getAgingReceivables);
  fastify.get('/aging/payables', ReportingController.getAgingPayables);
  fastify.get('/cash-flow', ReportingController.getCashFlow);
}

