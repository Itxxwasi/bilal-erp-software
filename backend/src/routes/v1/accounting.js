import { AccountingController } from '../../controllers/AccountingController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function accountingRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  // Chart of Accounts
  fastify.post('/accounts', {
    preHandler: [authorize(['accounting:create'])],
  }, AccountingController.createAccount);
  fastify.get('/accounts', AccountingController.listAccounts);

  // Vouchers
  fastify.post('/vouchers', {
    preHandler: [authorize(['accounting:create'])],
  }, AccountingController.createVoucher);
  fastify.post('/vouchers/:id/post', {
    preHandler: [authorize(['accounting:post'])],
  }, AccountingController.postVoucher);

  // Ledger
  fastify.get('/ledger/:accountId', AccountingController.getLedger);
}

