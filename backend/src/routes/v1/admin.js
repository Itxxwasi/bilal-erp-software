import { AdminController } from '../../controllers/AdminController.js';
import { authenticate, authorize } from '../../middleware/auth.js';

export default async function adminRoutes(fastify, options) {
  fastify.addHook('preHandler', authenticate);

  // Users - require admin permission
  fastify.post('/users', {
    preHandler: [authorize(['admin:users:create'])],
  }, AdminController.createUser);
  
  fastify.get('/users', {
    preHandler: [authorize(['admin:users:read'])],
  }, AdminController.listUsers);
  
  fastify.put('/users/:id', {
    preHandler: [authorize(['admin:users:update'])],
  }, AdminController.updateUser);
  
  fastify.delete('/users/:id', {
    preHandler: [authorize(['admin:users:delete'])],
  }, AdminController.deleteUser);

  // Roles - require admin permission
  fastify.post('/roles', {
    preHandler: [authorize(['admin:roles:create'])],
  }, AdminController.createRole);
  
  fastify.get('/roles', {
    preHandler: [authorize(['admin:roles:read'])],
  }, AdminController.listRoles);
  
  fastify.put('/roles/:id', {
    preHandler: [authorize(['admin:roles:update'])],
  }, AdminController.updateRole);

  // Settings
  fastify.get('/settings/company', {
    preHandler: [authorize(['admin:settings:read'])],
  }, AdminController.getCompanySettings);
  
  fastify.put('/settings/company', {
    preHandler: [authorize(['admin:settings:update'])],
  }, AdminController.updateCompanySettings);
}

