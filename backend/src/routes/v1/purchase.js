import { PurchaseController } from '../../controllers/PurchaseController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function purchaseRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  // Purchase Orders
  fastify.post('/pos', {
    preHandler: [authorize(['purchase:create'])],
  }, PurchaseController.createPO);

  // GRN
  fastify.post('/grns', {
    preHandler: [authorize(['purchase:create'])],
  }, PurchaseController.createGRN);
  fastify.post('/grns/:id/post', {
    preHandler: [authorize(['purchase:post'])],
  }, PurchaseController.postGRN);

  // Purchase Invoices
  fastify.post('/invoices', {
    preHandler: [authorize(['purchase:create'])],
  }, PurchaseController.createPurchaseInvoice);
  fastify.post('/invoices/:id/post', {
    preHandler: [authorize(['purchase:post'])],
  }, PurchaseController.postPurchaseInvoice);

  // Purchase Returns
  fastify.post('/returns', {
    preHandler: [authorize(['purchase:create'])],
  }, PurchaseController.createReturn);
  fastify.get('/returns', PurchaseController.listReturns);
  fastify.post('/returns/:id/post', {
    preHandler: [authorize(['purchase:post'])],
  }, PurchaseController.postReturn);
}

