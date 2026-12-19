import { pool } from "../db/pool.js";

export async function pipeline() {
  const result = await pool.query(
    "SELECT stage, COUNT(*)::int AS count, COALESCE(SUM(value),0)::float AS total_value FROM deals GROUP BY stage",
  );
  return result.rows;
}

export async function staleDeals(days: number) {
  const result = await pool.query(
    `SELECT d.*, c.name AS company_name,
       COALESCE(MAX(a.created_at), d.created_at) AS last_activity_at
     FROM deals d JOIN companies c ON c.id=d.company_id
     LEFT JOIN activities a ON a.deal_id=d.id
     WHERE d.stage NOT IN ('won','lost')
     GROUP BY d.id,c.name
     HAVING COALESCE(MAX(a.created_at), d.created_at) < NOW() - ($1 * INTERVAL '1 day')
     ORDER BY last_activity_at`,
    [days],
  );
  return result.rows;
}

export async function winRate() {
  const result = await pool.query(
    `SELECT COUNT(*) FILTER (WHERE stage='won')::int AS won,
            COUNT(*) FILTER (WHERE stage='lost')::int AS lost
     FROM deals WHERE stage IN ('won','lost')`,
  );
  const { won, lost } = result.rows[0];
  return { won, lost, rate: won + lost ? Math.round(won / (won + lost) * 1000) / 10 : 0 };
}
