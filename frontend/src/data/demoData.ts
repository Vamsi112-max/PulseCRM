import { Activity, Company, Contact, Deal, RequestRecord, Stage } from "../types";

export const demoCompanies: Company[] = [
  { id: "c1", name: "Northstar Labs", industry: "Software", website: "https://northstar.example", created_at: "2026-11-12T09:00:00Z" },
  { id: "c2", name: "Greenfield Energy", industry: "Energy", website: "https://greenfield.example", created_at: "2026-11-08T09:00:00Z" },
  { id: "c3", name: "Harbor Retail", industry: "Retail", website: "https://harbor.example", created_at: "2026-10-28T09:00:00Z" },
  { id: "c4", name: "Apex Logistics", industry: "Logistics", website: "https://apex.example", created_at: "2026-10-21T09:00:00Z" },
  { id: "c5", name: "Lumina Health", industry: "Healthcare", website: "https://lumina.example", created_at: "2026-10-16T09:00:00Z" },
  { id: "c6", name: "Kite Financial", industry: "Fintech", website: "https://kite.example", created_at: "2026-10-10T09:00:00Z" },
];

export const demoContacts: Contact[] = [
  { id: "t1", company_id: "c1", first_name: "Ava", last_name: "Stone", email: "ava@northstar.example", phone: "555-0101" },
  { id: "t2", company_id: "c1", first_name: "Ben", last_name: "Lee", email: "ben@northstar.example", phone: "555-0102" },
  { id: "t3", company_id: "c2", first_name: "Cara", last_name: "Diaz", email: "cara@greenfield.example", phone: "555-0103" },
  { id: "t4", company_id: "c3", first_name: "Eli", last_name: "Moss", email: "eli@harbor.example", phone: "555-0105" },
  { id: "t5", company_id: "c4", first_name: "Mia", last_name: "Chen", email: "mia@apex.example", phone: "555-0110" },
  { id: "t6", company_id: "c5", first_name: "Noah", last_name: "Williams", email: "noah@lumina.example", phone: "555-0115" },
  { id: "t7", company_id: "c6", first_name: "Olivia", last_name: "Martin", email: "olivia@kite.example", phone: "555-0120" },
  { id: "t8", company_id: "c2", first_name: "Drew", last_name: "Fox", email: "drew@greenfield.example", phone: "555-0104" },
];

const deal = (
  id: string, company_id: string, contact_id: string, title: string, value: number,
  stage: Stage, stale = false,
): Deal => ({
  id, company_id, contact_id, title, value, stage,
  company_name: demoCompanies.find((item) => item.id === company_id)?.name,
  first_name: demoContacts.find((item) => item.id === contact_id)?.first_name,
  last_name: demoContacts.find((item) => item.id === contact_id)?.last_name,
  expected_close_date: stale ? "2026-12-01" : "2027-02-15",
});

export const demoDeals: Deal[] = [
  deal("d1", "c1", "t1", "Cloud migration", 42000, "proposal", true),
  deal("d2", "c1", "t2", "Analytics add-on", 18000, "qualified"),
  deal("d3", "c2", "t3", "Solar fleet rollout", 95000, "proposal", true),
  deal("d4", "c2", "t8", "Grid monitoring", 31000, "lead"),
  deal("d5", "c3", "t4", "POS expansion", 27000, "won"),
  deal("d6", "c3", "t4", "Store audit", 12000, "lost"),
  deal("d7", "c4", "t5", "Warehouse automation", 68000, "qualified"),
  deal("d8", "c4", "t5", "Freight visibility", 24000, "lead"),
  deal("d9", "c5", "t6", "Patient portal", 86000, "lead", true),
  deal("d10", "c5", "t6", "Clinical data migration", 54000, "qualified"),
  deal("d11", "c6", "t7", "Risk dashboard", 39000, "won"),
  deal("d12", "c6", "t7", "Mobile banking upgrade", 73000, "proposal"),
];

export const demoActivities: Record<string, Activity[]> = {
  d1: [
    { id: "a1", deal_id: "d1", type: "call", description: "Discovery call completed", created_at: "2026-12-10T10:00:00Z" },
    { id: "a2", deal_id: "d1", type: "email", description: "Proposal sent for review", created_at: "2026-12-08T14:30:00Z" },
  ],
  d2: [{ id: "a3", deal_id: "d2", type: "meeting", description: "Requirements workshop", created_at: "2026-12-18T15:00:00Z" }],
  d3: [{ id: "a4", deal_id: "d3", type: "note", description: "Technical feasibility review", created_at: "2026-12-01T12:00:00Z" }],
  d4: [{ id: "a5", deal_id: "d4", type: "call", description: "Initial outreach and qualification", created_at: "2026-12-18T09:30:00Z" }],
  d5: [{ id: "a6", deal_id: "d5", type: "meeting", description: "Contract signed", created_at: "2026-12-12T11:00:00Z" }],
  d6: [{ id: "a7", deal_id: "d6", type: "email", description: "Loss follow-up sent", created_at: "2026-12-04T10:00:00Z" }],
  d7: [{ id: "a8", deal_id: "d7", type: "call", description: "Automation scope confirmed", created_at: "2026-12-17T16:00:00Z" }],
  d8: [{ id: "a9", deal_id: "d8", type: "note", description: "Freight visibility needs mapped", created_at: "2026-12-15T12:00:00Z" }],
  d9: [{ id: "a10", deal_id: "d9", type: "email", description: "Security questionnaire sent", created_at: "2026-11-29T10:00:00Z" }],
  d10: [{ id: "a11", deal_id: "d10", type: "meeting", description: "Data migration plan reviewed", created_at: "2026-12-19T08:00:00Z" }],
  d11: [{ id: "a12", deal_id: "d11", type: "call", description: "Risk dashboard approved", created_at: "2026-12-14T10:00:00Z" }],
  d12: [{ id: "a13", deal_id: "d12", type: "meeting", description: "Mobile roadmap workshop", created_at: "2026-12-16T13:00:00Z" }],
};

export const demoPipeline = [
  { stage: "lead", count: 3, total_value: 128000 },
  { stage: "qualified", count: 3, total_value: 113000 },
  { stage: "proposal", count: 3, total_value: 210000 },
  { stage: "won", count: 2, total_value: 66000 },
  { stage: "lost", count: 1, total_value: 12000 },
];

export const demoWinRate = { won: 2, lost: 1, rate: 66.7 };

export const demoEndpoints = [
  { method: "GET", path: "/companies", description: "List companies" },
  { method: "POST", path: "/companies", description: "Create a company" },
  { method: "GET", path: "/contacts", description: "List/search contacts" },
  { method: "POST", path: "/deals", description: "Create a deal" },
  { method: "GET", path: "/deals", description: "List/filter deals" },
  { method: "PATCH", path: "/deals/:id/stage", description: "Move deal stage" },
  { method: "GET", path: "/insights/pipeline", description: "Pipeline totals" },
  { method: "GET", path: "/insights/stale-deals", description: "Stale deals" },
  { method: "GET", path: "/insights/win-rate", description: "Win rate" },
];

export const demoSchema = {
  tables: [
    { table_name: "companies", column_name: "id", data_type: "uuid", is_nullable: "NO", enum_type: "" },
    { table_name: "companies", column_name: "name", data_type: "text", is_nullable: "NO", enum_type: "" },
    { table_name: "contacts", column_name: "company_id", data_type: "uuid", is_nullable: "NO", enum_type: "" },
    { table_name: "contacts", column_name: "email", data_type: "text", is_nullable: "NO", enum_type: "" },
    { table_name: "deals", column_name: "stage", data_type: "USER-DEFINED", is_nullable: "NO", enum_type: "deal_stage" },
    { table_name: "deals", column_name: "value", data_type: "numeric", is_nullable: "NO", enum_type: "" },
    { table_name: "activities", column_name: "type", data_type: "USER-DEFINED", is_nullable: "NO", enum_type: "activity_type" },
  ],
  foreignKeys: [
    { table_name: "contacts", column_name: "company_id", foreign_table: "companies", foreign_column: "id" },
    { table_name: "deals", column_name: "company_id", foreign_table: "companies", foreign_column: "id" },
    { table_name: "deals", column_name: "contact_id", foreign_table: "contacts", foreign_column: "id" },
    { table_name: "activities", column_name: "deal_id", foreign_table: "deals", foreign_column: "id" },
  ],
};

export const demoTables = [
  { table: "companies", count: demoCompanies.length, latest: demoCompanies.slice(0, 5) },
  { table: "contacts", count: demoContacts.length, latest: demoContacts.slice(0, 5) },
  { table: "deals", count: demoDeals.length, latest: demoDeals.slice(0, 5) },
  { table: "activities", count: Object.values(demoActivities).flat().length, latest: Object.values(demoActivities).flat().slice(0, 5) },
];

export function getDemoRequests(): RequestRecord[] {
  try {
    const value = JSON.parse(localStorage.getItem("pulsecrm-demo-requests") ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function recordDemoRequest(method: string, path: string, body: unknown, responseBody: unknown, statusCode = 200) {
  const record: RequestRecord = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    method,
    path,
    query: {},
    body,
    statusCode,
    durationMs: Math.round(18 + Math.random() * 55),
    responseBody,
    sql: [{
      text: method === "PATCH" ? "UPDATE deals SET stage=$1, updated_at=NOW() WHERE id=$2 RETURNING *"
        : method === "POST" ? "INSERT INTO deals(...) VALUES(...) RETURNING *"
          : "SELECT * FROM deals WHERE stage=$1 ORDER BY updated_at DESC",
      params: method === "PATCH" ? [body, path] : [body],
      durationMs: 4.2,
    }],
    pipeline: ["Route", "Validation", "Controller", "Service", "SQL", "Response"],
  };
  const requests = [record, ...getDemoRequests()].slice(0, 100);
  localStorage.setItem("pulsecrm-demo-requests", JSON.stringify(requests));
}
