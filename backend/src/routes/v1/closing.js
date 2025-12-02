import { ClosingController } from '../../controllers/ClosingController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function closingRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.post('/periods/:periodId/close', {
    preHandler: [authorize(['closing:close'])],
  }, ClosingController.closePeriod);

  fastify.post('/years/:fiscalYearId/close', {
    preHandler: [authorize(['closing:close'])],
  }, ClosingController.closeYear);

  fastify.post('/periods/:periodId/reopen', {
    preHandler: [authorize(['closing:reopen'])],
  }, ClosingController.reopenPeriod);
}

