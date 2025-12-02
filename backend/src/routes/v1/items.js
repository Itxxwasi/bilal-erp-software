import { ItemController } from '../../controllers/ItemController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function itemRoutes(fastify, options) {
  // All routes require authentication
  fastify.addHook('preHandler', authenticate);

  // Search (for typeahead)
  fastify.get('/search', ItemController.search);

  // CRUD operations
  fastify.post('/', {
    preHandler: [authorize(['items:create'])],
  }, ItemController.create);

  fastify.get('/', ItemController.list);
  fastify.get('/:id', ItemController.getById);
  
  fastify.put('/:id', {
    preHandler: [authorize(['items:update'])],
  }, ItemController.update);

  fastify.delete('/:id', {
    preHandler: [authorize(['items:delete'])],
  }, ItemController.delete);
}

