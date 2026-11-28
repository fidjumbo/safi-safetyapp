import AuditLog from '../models/AuditLog.js';

export async function writeAudit(req, action, entityType, entityId, details = {}) {
  await AuditLog.create({
    actor: req.user?._id || null,
    action, entityType, entityId, details,
    ipAddress: req.ip || ''
  });
}
