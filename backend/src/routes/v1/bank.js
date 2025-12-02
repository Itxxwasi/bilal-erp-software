import { BankController } from '../../controllers/BankController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function bankRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  fastify.post('/accounts', {
    preHandler: [authorize(['bank:create'])],
  }, BankController.createAccount);
  fastify.get('/accounts', BankController.listAccounts);

  fastify.post('/import', {
    preHandler: [authorize(['bank:import'])],
  }, BankController.importStatement);
  
  fastify.get('/reconcile/:bankAccountId', BankController.getReconciliation);
  fastify.post('/reconcile/:bankAccountId', {
    preHandler: [authorize(['bank:reconcile'])],
  }, BankController.reconcile);

  fastify.post('/transfer', {
    preHandler: [authorize(['bank:transfer'])],
  }, BankController.transfer);

  // Cheque Management
  fastify.post('/cheques', {
    preHandler: [authorize(['bank:create'])],
  }, BankController.createCheque);
  fastify.get('/cheques', BankController.listCheques);
  fastify.put('/cheques/:id/status', {
    preHandler: [authorize(['bank:update'])],
  }, BankController.updateChequeStatus);
}

