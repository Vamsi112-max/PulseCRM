import { pool } from "../db/pool.js";
import { ApiError } from "../middleware/errors.js";

export type CompanyInput = { name: string; industry?: string | null; website?: string | null };
export type ContactInput = {
  company_id: string; first_name: string; last_name: string; email: string; phone?: string | null;
};
export type DealInput = {
  company_id: string; contact_id: string; title: string; value: number;
  stage?: string; expected_close_date?: string | null;
};

function duplicate(error: unknown, message: string): never {
  const code = (error as { code?: string }).code;
  if (code === "23505") throw new ApiError(409, "DUPLICATE_EMAIL", message);
  if (code === "23503") throw new ApiError(404, "NOT_FOUND", "Related record not found");
  throw error;
}

export const companies = {
  async create(input: CompanyInput) {
    const result = await pool.query(
      "INSERT INTO companies(name, industry, website) VALUES ($1,$2,$3) RETURNING *",
      [input.name, input.industry ?? null, input.website ?? null],
    );
    return result.rows[0];
  },
  async list() {
    return (await pool.query("SELECT * FROM companies ORDER BY created_at DESC")).rows;
  },
  async get(id: string) {
    const result = await pool.query("SELECT * FROM companies WHERE id=$1", [id]);
    if (!result.rows[0]) throw new ApiError(404, "NOT_FOUND", "Company not found");
    return result.rows[0];
  },
  async update(id: string, input: CompanyInput) {
    const result = await pool.query(
      "UPDATE companies SET name=$1, industry=$2, website=$3 WHERE id=$4 RETURNING *",
      [input.name, input.industry ?? null, input.website ?? null, id],
    );
    if (!result.rows[0]) throw new ApiError(404, "NOT_FOUND", "Company not found");
    return result.rows[0];
  },
  async remove(id: string) {
    const result = await pool.query("DELETE FROM companies WHERE id=$1 RETURNING id", [id]);
    if (!result.rows[0]) throw new ApiError(404, "NOT_FOUND", "Company not found");
  },
};

export const contacts = {
  async create(input: ContactInput) {
    try {
      const result = await pool.query(
        "INSERT INTO contacts(company_id, first_name, last_name, email, phone) VALUES($1,$2,$3,$4,$5) RETURNING *",
        [input.company_id, input.first_name, input.last_name, input.email, input.phone ?? null],
      );
      return result.rows[0];
    } catch (error) { duplicate(error, "A contact with this email already exists"); }
  },
  async list(companyId?: string, search?: string) {
    const values: unknown[] = [];
    const clauses: string[] = [];
    if (companyId) { values.push(companyId); clauses.push(`company_id=$${values.length}`); }
    if (search) {
      values.push(`%${search}%`);
      clauses.push(`(first_name ILIKE $${values.length} OR last_name ILIKE $${values.length} OR email ILIKE $${values.length})`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    return (await pool.query(`SELECT * FROM contacts ${where} ORDER BY created_at DESC`, values)).rows;
  },
  async get(id: string) {
    const result = await pool.query("SELECT * FROM contacts WHERE id=$1", [id]);
    if (!result.rows[0]) throw new ApiError(404, "NOT_FOUND", "Contact not found");
    return result.rows[0];
  },
  async update(id: string, input: ContactInput) {
    try {
      const result = await pool.query(
        "UPDATE contacts SET company_id=$1, first_name=$2, last_name=$3, email=$4, phone=$5 WHERE id=$6 RETURNING *",
        [input.company_id, input.first_name, input.last_name, input.email, input.phone ?? null, id],
      );
      if (!result.rows[0]) throw new ApiError(404, "NOT_FOUND", "Contact not found");
      return result.rows[0];
    } catch (error) { duplicate(error, "A contact with this email already exists"); }
  },
  async remove(id: string) {
    const result = await pool.query("DELETE FROM contacts WHERE id=$1 RETURNING id", [id]);
    if (!result.rows[0]) throw new ApiError(404, "NOT_FOUND", "Contact not found");
  },
};

export const deals = {
  async create(input: DealInput) {
    try {
      const result = await pool.query(
        `INSERT INTO deals(company_id,contact_id,title,value,stage,expected_close_date)
         VALUES($1,$2,$3,$4,$5,$6) RETURNING *`,
        [input.company_id, input.contact_id, input.title, input.value, input.stage ?? "lead", input.expected_close_date ?? null],
      );
      return result.rows[0];
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "23503") throw new ApiError(404, "NOT_FOUND", "Company or contact not found");
      throw error;
    }
  },
  async list(stage?: string, minValue?: number, page = 1, limit = 20) {
    const values: unknown[] = [];
    const clauses: string[] = [];
    if (stage) { values.push(stage); clauses.push(`stage=$${values.length}`); }
    if (minValue !== undefined) { values.push(minValue); clauses.push(`value >= $${values.length}`); }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const count = await pool.query(`SELECT COUNT(*)::int AS count FROM deals ${where}`, values);
    values.push(limit, (page - 1) * limit);
    const rows = await pool.query(
      `SELECT d.*, c.name AS company_name, ct.first_name, ct.last_name
       FROM deals d JOIN companies c ON c.id=d.company_id JOIN contacts ct ON ct.id=d.contact_id
       ${where} ORDER BY d.updated_at DESC LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values,
    );
    return { data: rows.rows, pagination: { page, limit, total: count.rows[0].count } };
  },
  async get(id: string) {
    const result = await pool.query(
      `SELECT d.*, row_to_json(c) AS company, row_to_json(ct) AS contact,
              COALESCE((SELECT json_agg(a ORDER BY a.created_at DESC) FROM activities a WHERE a.deal_id=d.id), '[]') AS recent_activities
       FROM deals d JOIN companies c ON c.id=d.company_id JOIN contacts ct ON ct.id=d.contact_id WHERE d.id=$1`,
      [id],
    );
    if (!result.rows[0]) throw new ApiError(404, "NOT_FOUND", "Deal not found");
    return result.rows[0];
  },
  async moveStage(id: string, nextStage: string) {
    const current = await pool.query("SELECT stage FROM deals WHERE id=$1", [id]);
    if (!current.rows[0]) throw new ApiError(404, "NOT_FOUND", "Deal not found");
    const order = ["lead", "qualified", "proposal", "won", "lost"];
    const from = current.rows[0].stage as string;
    const allowed = from === "lead" ? ["qualified"] : from === "qualified" ? ["proposal"] :
      from === "proposal" ? ["won", "lost"] : [];
    if (!allowed.includes(nextStage)) {
      throw new ApiError(400, "INVALID_STAGE_TRANSITION",
        `Cannot move deal from ${from} to ${nextStage}. Allowed: ${allowed.join(", ") || "none"}`);
    }
    const result = await pool.query(
      "UPDATE deals SET stage=$1, updated_at=NOW() WHERE id=$2 RETURNING *", [nextStage, id],
    );
    return result.rows[0];
  },
  async remove(id: string) {
    const result = await pool.query("DELETE FROM deals WHERE id=$1 RETURNING id", [id]);
    if (!result.rows[0]) throw new ApiError(404, "NOT_FOUND", "Deal not found");
  },
};

export const activities = {
  async create(dealId: string, input: { type: string; description: string }) {
    const deal = await pool.query("SELECT stage FROM deals WHERE id=$1", [dealId]);
    if (!deal.rows[0]) throw new ApiError(404, "NOT_FOUND", "Deal not found");
    if (["won", "lost"].includes(deal.rows[0].stage)) {
      throw new ApiError(400, "CLOSED_DEAL_ACTIVITY", "Cannot add activity to a won or lost deal");
    }
    const result = await pool.query(
      "INSERT INTO activities(deal_id,type,description) VALUES($1,$2,$3) RETURNING *",
      [dealId, input.type, input.description],
    );
    return result.rows[0];
  },
  async list(dealId: string) {
    const deal = await pool.query("SELECT id FROM deals WHERE id=$1", [dealId]);
    if (!deal.rows[0]) throw new ApiError(404, "NOT_FOUND", "Deal not found");
    return (await pool.query("SELECT * FROM activities WHERE deal_id=$1 ORDER BY created_at DESC", [dealId])).rows;
  },
};
