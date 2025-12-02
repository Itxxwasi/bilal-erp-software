import { CategoryController } from '../../controllers/CategoryController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function categoryRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.post('/', {
    preHandler: [authorize(['items:create'])],
  }, CategoryController.create);

  fastify.get('/', CategoryController.list);

  fastify.put('/:id', {
    preHandler: [authorize(['items:update'])],
  }, CategoryController.update);

  fastify.delete('/:id', {
    preHandler: [authorize(['items:delete'])],
  }, CategoryController.delete);
}

