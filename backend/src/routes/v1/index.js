export default async function v1Routes(fastify, options) {
  // Health check for API
  fastify.get('/health', async (request, reply) => {
    return { status: 'ok', version: 'v1' };
  });

  // Register module routes
  await fastify.register(import('./auth.js'), { prefix: '/auth' });
  await fastify.register(import('./items.js'), { prefix: '/items' });
  await fastify.register(import('./categories.js'), { prefix: '/categories' });
  await fastify.register(import('./pricelists.js'), { prefix: '/pricelists' });
  await fastify.register(import('./contacts.js'), { prefix: '/contacts' });
  await fastify.register(import('./warehouses.js'), { prefix: '/warehouses' });
  await fastify.register(import('./accounting.js'), { prefix: '/accounting' });
  await fastify.register(import('./payments.js'), { prefix: '/payments' });
  await fastify.register(import('./import-export.js'), { prefix: '/import-export' });
  await fastify.register(import('./sales.js'), { prefix: '/sales' });
  await fastify.register(import('./purchase.js'), { prefix: '/purchase' });
  await fastify.register(import('./inventory.js'), { prefix: '/inventory' });
  await fastify.register(import('./bank.js'), { prefix: '/bank' });
  await fastify.register(import('./reports.js'), { prefix: '/reports' });
  await fastify.register(import('./closing.js'), { prefix: '/closing' });
  await fastify.register(import('./dashboard.js'), { prefix: '/dashboard' });
  await fastify.register(import('./admin.js'), { prefix: '/admin' });
}

