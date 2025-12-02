import AuditLog from '../models/AuditLog.js';

export class AuditService {
  static async log({
    action,
    entityType,
    entityId,
    userId,
    companyId,
    changes = null,
    ipAddress = null,
    userAgent = null,
    metadata = null,
  }) {
    try {
      await AuditLog.create({
        action,
        entityType,
        entityId,
        userId,
        companyId,
        changes,
        ipAddress,
        userAgent,
        metadata,
      });
    } catch (error) {
      // Don't throw - audit logging should not break the main flow
      console.error('Audit log error:', error);
    }
  }

  static async getLogs(entityType, entityId, options = {}) {
    const { page = 1, limit = 20 } = options;
    const skip = (page - 1) * limit;

    return await AuditLog.find({ entityType, entityId })
      .populate('userId', 'username email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
  }
}

