import { z } from 'zod';

// Common validation schemas
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export const dateRangeSchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

// Validation middleware
export const validate = (schema) => {
  return async (request, reply) => {
    try {
      const validated = schema.parse({
        ...request.query,
        ...request.params,
        ...request.body,
      });
      request.validated = validated;
    } catch (error) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: {
            message: 'Validation error',
            statusCode: 400,
            details: error.errors,
          },
        });
      }
      throw error;
    }
  };
};

