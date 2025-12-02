import { DashboardController } from '../../controllers/DashboardController.js';
import { authenticate } from '../../middleware/auth.js';

export default async function dashboardRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.get('/kpis', DashboardController.getKPIs);
  fastify.get('/transactions', DashboardController.getRecentTransactions);
}

