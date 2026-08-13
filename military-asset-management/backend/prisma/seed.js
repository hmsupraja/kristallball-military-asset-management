import bcrypt from "bcryptjs";
import db from "../config/db.js";

const passwordHash = async password => bcrypt.hash(password, 10);

async function main() {
  const alpha = await db.query(
    `INSERT INTO bases (name, location)
     VALUES ('Fort Alpha', 'Base #1')
     ON CONFLICT DO NOTHING
     RETURNING id`
  );

  const bravo = await db.query(
    `INSERT INTO bases (name, location)
     VALUES ('Fort Bravo', 'Base #2')
     ON CONFLICT DO NOTHING
     RETURNING id`
  );

  const bases = await db.query(`SELECT id, name FROM bases ORDER BY id`);
  const alphaId = bases.rows[0].id;
  const bravoId = bases.rows[1]?.id || alphaId;

  const equipment = [
    ["M4 Carbine", "WEAPON"],
    ["Humvee", "VEHICLE"],
    ["5.56mm Ammo", "AMMUNITION"]
  ];

  for (const [name, category] of equipment) {
    await db.query(
      `INSERT INTO equipment_types (name, category)
       SELECT $1, $2
       WHERE NOT EXISTS (
         SELECT 1 FROM equipment_types WHERE name = $1
       )`,
      [name, category]
    );
  }

  const types = await db.query(`SELECT id FROM equipment_types ORDER BY id`);

  const users = [
    ["admin_user", "AdminPass123!", "ADMIN", null],
    ["commander_alpha", "CommandPass123!", "BASE_COMMANDER", alphaId],
    ["logistics_officer", "LogisticsPass123!", "LOGISTICS_OFFICER", alphaId]
  ];

  for (const [username, password, role, baseId] of users) {
    const hash = await passwordHash(password);
    await db.query(
      `INSERT INTO users (username, password_hash, role, base_id)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (username)
       DO UPDATE SET password_hash = EXCLUDED.password_hash,
                     role = EXCLUDED.role,
                     base_id = EXCLUDED.base_id`,
      [username, hash, role, baseId]
    );
  }

  for (const baseId of [alphaId, bravoId]) {
    for (const type of types.rows) {
      await db.query(
        `INSERT INTO assets (base_id, equipment_type_id, quantity)
         VALUES ($1, $2, $3)
         ON CONFLICT (base_id, equipment_type_id) DO NOTHING`,
        [baseId, type.id, baseId === alphaId ? 100 : 50]
      );
    }
  }

  console.log("Seed complete.");
}

main().catch(console.error);
