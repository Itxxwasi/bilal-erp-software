import { ContactController } from '../../controllers/ContactController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function contactRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.get('/search', ContactController.search);
  fastify.post('/', {
    preHandler: [authorize(['contacts:create'])],
  }, ContactController.create);
  fastify.get('/', ContactController.list);
  fastify.get('/:id', ContactController.getById);
  fastify.put('/:id', {
    preHandler: [authorize(['contacts:update'])],
  }, ContactController.update);
  fastify.delete('/:id', {
    preHandler: [authorize(['contacts:delete'])],
  }, ContactController.delete);
}

