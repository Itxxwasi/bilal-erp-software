import { WarehouseController } from '../../controllers/WarehouseController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function warehouseRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.post('/', {
    preHandler: [authorize(['warehouses:create'])],
  }, WarehouseController.create);
  fastify.get('/', WarehouseController.list);
  fastify.get('/:id', WarehouseController.getById);
  fastify.put('/:id', {
    preHandler: [authorize(['warehouses:update'])],
  }, WarehouseController.update);
}

