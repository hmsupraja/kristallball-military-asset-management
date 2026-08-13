import db from "../config/db.js";

export const createAuditLog = async (userId, action, details) => {
  await db.query(
    `INSERT INTO audit_logs (user_id, action, details)
     VALUES ($1, $2, $3)`,
    [userId, action, details]
  );
};

export const audit = createAuditLog;