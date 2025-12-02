import { ImportExportController } from '../../controllers/ImportExportController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function importExportRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  // Export
  fastify.get('/items/export', {
    preHandler: [authorize(['items:export'])],
  }, ImportExportController.exportItems);

  fastify.get('/contacts/export', {
    preHandler: [authorize(['contacts:export'])],
  }, ImportExportController.exportContacts);

  // Import
  fastify.post('/items/import', {
    preHandler: [authorize(['items:create'])],
  }, ImportExportController.importItems);

  fastify.post('/contacts/import', {
    preHandler: [authorize(['contacts:create'])],
  }, ImportExportController.importContacts);

  // Job Status
  fastify.get('/import/status/:jobId', ImportExportController.getImportStatus);
}

