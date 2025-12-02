import { PriceListController } from '../../controllers/PriceListController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function priceListRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.post('/', {
    preHandler: [authorize(['items:create'])],
  }, PriceListController.create);

  fastify.get('/', PriceListController.list);
  fastify.get('/:id', PriceListController.getById);

  fastify.put('/:id', {
    preHandler: [authorize(['items:update'])],
  }, PriceListController.update);

  fastify.delete('/:id', {
    preHandler: [authorize(['items:delete'])],
  }, PriceListController.delete);
}

