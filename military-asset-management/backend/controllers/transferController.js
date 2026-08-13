import db from "../config/db.js";
import { assertBaseAccess } from "../middlewares/authMiddleware.js";

export const createTransfer = async (req, res) => {
  const client = await db.connect();

  try {
    const { sourceBaseId, destinationBaseId, equipmentTypeId, quantity } = req.body;
    const userId = req.user.id;

    if (!sourceBaseId || !destinationBaseId || !equipmentTypeId || !quantity) {
      return res.status(400).json({ message: "All transfer fields are required." });
    }

    if (Number(sourceBaseId) === Number(destinationBaseId)) {
      return res.status(400).json({ message: "Source and destination bases must be different." });
    }

    if (!assertBaseAccess(req.user, sourceBaseId)) {
      return res.status(403).json({ message: "You cannot transfer from this base." });
    }

    await client.query("BEGIN");

    const sourceStock = await client.query(
      `SELECT id, quantity
       FROM assets
       WHERE base_id = $1 AND equipment_type_id = $2
       FOR UPDATE`,
      [sourceBaseId, equipmentTypeId]
    );

    if (!sourceStock.rows[0] || sourceStock.rows[0].quantity < Number(quantity)) {
      throw new Error("INSUFFICIENT_STOCK");
    }

    const transferQuery = `
      INSERT INTO transfers
        (source_base_id, destination_base_id, equipment_type_id, quantity, initiated_by)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id;
    `;

    const transferRes = await client.query(transferQuery, [
      sourceBaseId,
      destinationBaseId,
      equipmentTypeId,
      quantity,
      userId
    ]);

    await client.query(
      `UPDATE assets
       SET quantity = quantity - $1
       WHERE base_id = $2 AND equipment_type_id = $3`,
      [quantity, sourceBaseId, equipmentTypeId]
    );

    await client.query(
      `INSERT INTO assets (base_id, equipment_type_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (base_id, equipment_type_id)
       DO UPDATE SET quantity = assets.quantity + EXCLUDED.quantity`,
      [destinationBaseId, equipmentTypeId, quantity]
    );

    const details =
      `Transferred ${quantity} items (Type: ${equipmentTypeId}) ` +
      `from Base #${sourceBaseId} to Base #${destinationBaseId}`;

    await client.query(
      `INSERT INTO audit_logs (user_id, action, details)
       VALUES ($1, 'TRANSFER', $2)`,
      [userId, details]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      message: "Transfer completed successfully",
      transferId: transferRes.rows[0].id
    });
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.message === "INSUFFICIENT_STOCK") {
      return res.status(409).json({ message: "Insufficient stock at source base." });
    }

    return res.status(500).json({ error: "Transfer failed: " + error.message });
  } finally {
    client.release();
  }
};
export const listTransfers = async (req, res) => {
  try {
    const { baseId, equipmentTypeId } = req.query;

    let query = `
      SELECT
        t.id,
        t.source_base_id AS "sourceBaseId",
        sb.name AS "sourceBaseName",
        t.destination_base_id AS "destinationBaseId",
        db.name AS "destinationBaseName",
        t.equipment_type_id AS "equipmentTypeId",
        et.name AS "equipmentTypeName",
        t.quantity,
        t.status,
        t.timestamp,
        t.initiated_by AS "initiatedBy"
      FROM transfers t
      JOIN bases sb ON sb.id = t.source_base_id
      JOIN bases db ON db.id = t.destination_base_id
      JOIN equipment_types et ON et.id = t.equipment_type_id
      WHERE 1 = 1
    `;

    const params = [];

    if (baseId) {
      params.push(Number(baseId));
      query += `
        AND (
          t.source_base_id = $${params.length}
          OR t.destination_base_id = $${params.length}
        )
      `;
    }

    if (equipmentTypeId) {
      params.push(Number(equipmentTypeId));
      query += ` AND t.equipment_type_id = $${params.length}`;
    }

    // Base Commanders can only see transfers involving their base
    if (req.user.role === "BASE_COMMANDER") {
      params.push(req.user.baseId);
      query += `
        AND (
          t.source_base_id = $${params.length}
          OR t.destination_base_id = $${params.length}
        )
      `;
    }

    query += ` ORDER BY t.timestamp DESC`;

    const result = await db.query(query, params);

    return res.status(200).json(result.rows);
  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
};
