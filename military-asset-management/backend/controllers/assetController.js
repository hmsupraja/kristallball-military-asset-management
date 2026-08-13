import db from "../config/db.js";

export const getDashboardMetrics = async (req, res) => {
  try {
    const { baseId, equipmentTypeId, startDate, endDate } = req.query;

    const query = `
      WITH purchase_summary AS (
        SELECT COALESCE(SUM(quantity), 0) AS total_purchases
        FROM purchases
        WHERE ($1::int IS NULL OR base_id = $1)
          AND ($2::int IS NULL OR equipment_type_id = $2)
          AND ($3::timestamp IS NULL OR date >= $3)
          AND ($4::timestamp IS NULL OR date <= $4)
      ),
      transfer_in_summary AS (
        SELECT COALESCE(SUM(quantity), 0) AS total_transfer_in
        FROM transfers
        WHERE ($1::int IS NULL OR destination_base_id = $1)
          AND ($2::int IS NULL OR equipment_type_id = $2)
          AND ($3::timestamp IS NULL OR timestamp >= $3)
          AND ($4::timestamp IS NULL OR timestamp <= $4)
      ),
      transfer_out_summary AS (
        SELECT COALESCE(SUM(quantity), 0) AS total_transfer_out
        FROM transfers
        WHERE ($1::int IS NULL OR source_base_id = $1)
          AND ($2::int IS NULL OR equipment_type_id = $2)
          AND ($3::timestamp IS NULL OR timestamp >= $3)
          AND ($4::timestamp IS NULL OR timestamp <= $4)
      ),
      assignment_summary AS (
        SELECT COALESCE(SUM(quantity), 0) AS total_assigned
        FROM assignments
        WHERE ($1::int IS NULL OR base_id = $1)
          AND ($2::int IS NULL OR equipment_type_id = $2)
          AND ($3::timestamp IS NULL OR date >= $3)
          AND ($4::timestamp IS NULL OR date <= $4)
      ),
      expenditure_summary AS (
        SELECT COALESCE(SUM(quantity), 0) AS total_expended
        FROM expenditures
        WHERE ($1::int IS NULL OR base_id = $1)
          AND ($2::int IS NULL OR equipment_type_id = $2)
          AND ($3::timestamp IS NULL OR date >= $3)
          AND ($4::timestamp IS NULL OR date <= $4)
      ),
      current_stock AS (
        SELECT COALESCE(SUM(quantity), 0) AS closing_balance
        FROM assets
        WHERE ($1::int IS NULL OR base_id = $1)
          AND ($2::int IS NULL OR equipment_type_id = $2)
      )
      SELECT
        p.total_purchases,
        ti.total_transfer_in,
        to_sum.total_transfer_out,
        a.total_assigned,
        e.total_expended,
        cs.closing_balance,
        (p.total_purchases + ti.total_transfer_in - to_sum.total_transfer_out) AS net_movement,
        (
          cs.closing_balance
          - (p.total_purchases + ti.total_transfer_in - to_sum.total_transfer_out)
          + a.total_assigned
          + e.total_expended
        ) AS opening_balance
      FROM purchase_summary p,
           transfer_in_summary ti,
           transfer_out_summary to_sum,
           assignment_summary a,
           expenditure_summary e,
           current_stock cs;
    `;

    const result = await db.query(query, [
      baseId || null,
      equipmentTypeId || null,
      startDate || null,
      endDate || null
    ]);

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
