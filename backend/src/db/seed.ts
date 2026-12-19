import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pool } from "./pool.js";

async function main() {
  await pool.query(`
    DROP TABLE IF EXISTS activities, deals, contacts, companies CASCADE;
    DROP TYPE IF EXISTS activity_type CASCADE;
    DROP TYPE IF EXISTS deal_stage CASCADE;
  `);
  const schema = readFileSync(resolve(process.cwd(), "schema.sql"), "utf8");
  await pool.query(schema);
  await pool.query(`
    INSERT INTO companies(id,name,industry,website) VALUES
      ('11111111-1111-4111-8111-111111111111','Northstar Labs','Software','https://northstar.example'),
      ('22222222-2222-4222-8222-222222222222','Greenfield Energy','Energy','https://greenfield.example'),
      ('33333333-3333-4333-8333-333333333333','Harbor Retail','Retail','https://harbor.example');

    INSERT INTO contacts(id,company_id,first_name,last_name,email,phone) VALUES
      ('a1111111-1111-4111-8111-111111111111','11111111-1111-4111-8111-111111111111','Ava','Stone','ava@northstar.example','555-0101'),
      ('a2222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111','Ben','Lee','ben@northstar.example','555-0102'),
      ('a3333333-3333-4333-8333-333333333333','22222222-2222-4222-8222-222222222222','Cara','Diaz','cara@greenfield.example','555-0103'),
      ('a4444444-4444-4444-8444-444444444444','22222222-2222-4222-8222-222222222222','Drew','Fox','drew@greenfield.example','555-0104'),
      ('a5555555-5555-4555-8555-555555555555','33333333-3333-4333-8333-333333333333','Eli','Moss','eli@harbor.example','555-0105');

    INSERT INTO deals(id,company_id,contact_id,title,value,stage,expected_close_date,created_at,updated_at) VALUES
      ('d1111111-1111-4111-8111-111111111111','11111111-1111-4111-8111-111111111111','a1111111-1111-4111-8111-111111111111','Cloud migration',42000,'proposal','2026-02-15',NOW()-INTERVAL '40 days',NOW()-INTERVAL '40 days'),
      ('d2222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111','a2222222-2222-4222-8222-222222222222','Analytics add-on',18000,'qualified','2026-03-10',NOW()-INTERVAL '12 days',NOW()-INTERVAL '12 days'),
      ('d3333333-3333-4333-8333-333333333333','22222222-2222-4222-8222-222222222222','a3333333-3333-4333-8333-333333333333','Solar fleet rollout',95000,'proposal','2026-04-01',NOW()-INTERVAL '20 days',NOW()-INTERVAL '20 days'),
      ('d4444444-4444-4444-8444-444444444444','22222222-2222-4222-8222-222222222222','a4444444-4444-4444-8444-444444444444','Grid monitoring',31000,'lead','2026-04-20',NOW()-INTERVAL '2 days',NOW()-INTERVAL '2 days'),
      ('d5555555-5555-4555-8555-555555555555','33333333-3333-4333-8333-333333333333','a5555555-5555-4555-8555-555555555555','POS expansion',27000,'won','2026-01-20',NOW()-INTERVAL '60 days',NOW()-INTERVAL '8 days'),
      ('d6666666-6666-4666-8666-666666666666','33333333-3333-4333-8333-333333333333','a5555555-5555-4555-8555-555555555555','Store audit',12000,'lost','2026-01-10',NOW()-INTERVAL '50 days',NOW()-INTERVAL '15 days'),
      ('d7777777-7777-4777-8777-777777777777','11111111-1111-4111-8111-111111111111','a1111111-1111-4111-8111-111111111111','Security review',23000,'qualified','2026-03-15',NOW()-INTERVAL '9 days',NOW()-INTERVAL '9 days'),
      ('d8888888-8888-4888-8888-888888888888','22222222-2222-4222-8222-222222222222','a3333333-3333-4333-8333-333333333333','Battery storage',76000,'lead','2026-05-01',NOW()-INTERVAL '1 day',NOW()-INTERVAL '1 day');

    INSERT INTO activities(deal_id,type,description,created_at) VALUES
      ('d1111111-1111-4111-8111-111111111111','call','Discovery call',NOW()-INTERVAL '35 days'),
      ('d1111111-1111-4111-8111-111111111111','email','Sent proposal',NOW()-INTERVAL '16 days'),
      ('d2222222-2222-4222-8222-222222222222','meeting','Requirements workshop',NOW()-INTERVAL '2 days'),
      ('d3333333-3333-4333-8333-333333333333','note','Technical review',NOW()-INTERVAL '21 days'),
      ('d4444444-4444-4444-8444-444444444444','call','Initial outreach',NOW()-INTERVAL '1 day'),
      ('d5555555-5555-4555-8555-555555555555','meeting','Signed contract',NOW()-INTERVAL '8 days'),
      ('d6666666-6666-4666-8666-666666666666','email','Loss follow-up',NOW()-INTERVAL '15 days'),
      ('d7777777-7777-4777-8777-777777777777','call','Security questionnaire',NOW()-INTERVAL '10 days'),
      ('d8888888-8888-4888-8888-888888888888','note','New lead captured',NOW()-INTERVAL '1 day');
  `);
  console.log("PulseCRM database seeded");
  await pool.end();
}

main().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
