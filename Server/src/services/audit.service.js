import { AuditLog } from '../models/AuditLog.js';

export const recordAuditLog = async ({
  actorId = null,
  actorRole = 'system',
  action,
  targetType,
  targetId,
  metadata = {},
  ipAddress = '',
}) => {
  try {
    await AuditLog.create({
      actorId,
      actorRole,
      action,
      targetType,
      targetId: String(targetId),
      metadata,
      ipAddress,
    });
  } catch {
    // Non-blocking audit logging
  }
};
