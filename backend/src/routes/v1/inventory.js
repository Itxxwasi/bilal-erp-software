import { InventoryController } from '../../controllers/InventoryController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function inventoryRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  // Stock Transfers
  fastify.post('/transfers', {
    preHandler: [authorize(['inventory:create'])],
  }, InventoryController.createTransfer);
  fastify.post('/transfers/:id/complete', {
    preHandler: [authorize(['inventory:update'])],
  }, InventoryController.completeTransfer);

  // Stock Adjustments
  fastify.post('/adjustments', {
    preHandler: [authorize(['inventory:create'])],
  }, InventoryController.createAdjustment);
  fastify.post('/adjustments/:id/post', {
    preHandler: [authorize(['inventory:post'])],
  }, InventoryController.postAdjustment);
}

