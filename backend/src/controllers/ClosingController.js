import { ClosingService } from '../services/ClosingService.js';
import { AuditService } from '../services/AuditService.js';
import { logger } from '../utils/logger.js';

export class ClosingController {
  static async closePeriod(request, reply) {
    try {
      const { periodId } = request.params;
      const result = await ClosingService.closePeriod(
        periodId,
        request.user.companyId,
        request.user.id
      );

      await AuditService.log({
        action: 'close_period',
        entityType: 'fiscal_year',
        entityId: periodId,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({ success: true, data: result });
    } catch (error) {
      logger.error('Close period error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to close period', statusCode: 400 },
      });
    }
  }

  static async closeYear(request, reply) {
    try {
      const { fiscalYearId } = request.params;
      const fiscalYear = await ClosingService.closeYear(
        fiscalYearId,
        request.user.companyId,
        request.user.id
      );

      await AuditService.log({
        action: 'close_year',
        entityType: 'fiscal_year',
        entityId: fiscalYearId,
        userId: request.user.id,
        companyId: request.user.companyId,
      });

      return reply.send({ success: true, data: fiscalYear });
    } catch (error) {
      logger.error('Close year error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to close year', statusCode: 400 },
      });
    }
  }

  static async reopenPeriod(request, reply) {
    try {
      const { periodId } = request.params;
      const { reason } = request.body;

      // Check if user is admin (simplified - should use proper role check)
      // if (request.user.role.name !== 'Super Admin') {
      //   return reply.status(403).send({
      //     error: { message: 'Only admins can reopen periods', statusCode: 403 },
      //   });
      // }

      const period = await ClosingService.reopenPeriod(
        periodId,
        request.user.companyId,
        request.user.id,
        reason
      );

      await AuditService.log({
        action: 'reopen_period',
        entityType: 'fiscal_year',
        entityId: periodId,
        userId: request.user.id,
        companyId: request.user.companyId,
        metadata: { reason },
      });

      return reply.send({ success: true, data: period });
    } catch (error) {
      logger.error('Reopen period error:', error);
      return reply.status(400).send({
        error: { message: error.message || 'Failed to reopen period', statusCode: 400 },
      });
    }
  }
}

