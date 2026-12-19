import { pool } from "../db/pool.js";

export async function getSchema() {
  const columns = await pool.query(
    `SELECT table_name,column_name,data_type,is_nullable,column_default,
            COALESCE(udt_name,'') AS enum_type
     FROM information_schema.columns WHERE table_schema='public' ORDER BY table_name,ordinal_position`,
  );
  const constraints = await pool.query(
    `SELECT tc.table_name,tc.constraint_name,tc.constraint_type,
            kcu.column_name,cc.check_clause
     FROM information_schema.table_constraints tc
     LEFT JOIN information_schema.key_column_usage kcu USING(constraint_catalog,constraint_schema,constraint_name)
     LEFT JOIN information_schema.check_constraints cc USING(constraint_catalog,constraint_schema,constraint_name)
     WHERE tc.table_schema='public' ORDER BY tc.table_name,tc.constraint_name`,
  );
  const foreignKeys = await pool.query(
    `SELECT tc.table_name,kcu.column_name,ccu.table_name AS foreign_table,ccu.column_name AS foreign_column
     FROM information_schema.table_constraints tc
     JOIN information_schema.key_column_usage kcu USING(constraint_catalog,constraint_schema,constraint_name)
     JOIN information_schema.constraint_column_usage ccu USING(constraint_catalog,constraint_schema,constraint_name)
     WHERE tc.constraint_type='FOREIGN KEY' AND tc.table_schema='public'`,
  );
  return { tables: columns.rows, constraints: constraints.rows, foreignKeys: foreignKeys.rows };
}

export async function getTables() {
  const names = ["companies", "contacts", "deals", "activities"];
  const results = await Promise.all(names.map(async (name) => {
    const count = await pool.query(`SELECT COUNT(*)::int AS count FROM ${name}`);
    const latest = await pool.query(`SELECT * FROM ${name} ORDER BY created_at DESC LIMIT 5`);
    return { table: name, count: count.rows[0].count, latest: latest.rows };
  }));
  return results;
}
