import { PaymentAllocationController } from '../../controllers/PaymentAllocationController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function paymentRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.post('/allocations', {
    preHandler: [authorize(['accounting:create'])],
  }, PaymentAllocationController.createAllocation);

  fastify.get('/allocations', PaymentAllocationController.listAllocations);

  fastify.post('/allocations/:id/allocate', {
    preHandler: [authorize(['accounting:update'])],
  }, PaymentAllocationController.allocateToInvoices);

  fastify.post('/allocations/:id/post', {
    preHandler: [authorize(['accounting:post'])],
  }, PaymentAllocationController.postAllocation);

  fastify.get('/unallocated-invoices', PaymentAllocationController.getUnallocatedInvoices);
}

