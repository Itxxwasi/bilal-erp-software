import { SalesController } from '../../controllers/SalesController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function salesRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.post('/invoices', {
    preHandler: [authorize(['sales:create'])],
  }, SalesController.createInvoice);
  
  fastify.get('/invoices', SalesController.listInvoices);
  fastify.get('/invoices/:id', SalesController.getInvoice);
  fastify.put('/invoices/:id', {
    preHandler: [authorize(['sales:update'])],
  }, SalesController.updateInvoice);
  fastify.post('/invoices/:id/post', {
    preHandler: [authorize(['sales:post'])],
  }, SalesController.postInvoice);

  // Sales Returns
  fastify.post('/returns', {
    preHandler: [authorize(['sales:create'])],
  }, SalesController.createReturn);
  fastify.get('/returns', SalesController.listReturns);
  fastify.post('/returns/:id/post', {
    preHandler: [authorize(['sales:post'])],
  }, SalesController.postReturn);
}

