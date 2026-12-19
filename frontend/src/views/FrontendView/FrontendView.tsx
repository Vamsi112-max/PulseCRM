import { useEffect, useMemo, useState } from "react";
import { api } from "../../api/client";
import { Forms } from "../../components/Forms";
import { DealDrawer } from "../../components/DealDrawer";
import {
  demoActivities, demoCompanies, demoContacts, demoDeals, demoPipeline,
  demoWinRate, recordDemoRequest,
} from "../../data/demoData";
import { Company, Contact, Deal, Stage } from "../../types";

const stages: Stage[] = ["lead", "qualified", "proposal", "won", "lost"];
const nextStage: Record<Stage, Stage[]> = {
  lead: ["qualified"], qualified: ["proposal"], proposal: ["won", "lost"], won: [], lost: [],
};

type Pipeline = { stage: Stage; count: number; total_value: number };

export function FrontendView() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [pipeline, setPipeline] = useState<Pipeline[]>([]);
  const [stale, setStale] = useState<Deal[]>([]);
  const [winRate, setWinRate] = useState({ won: 0, lost: 0, rate: 0 });
  const [activities, setActivities] = useState(demoActivities);
  const [demoMode, setDemoMode] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  async function load() {
    try {
      const [companyRows, contactRows, dealRows, pipelineRows, staleRows, win] = await Promise.all([
        api<Company[]>("/companies"), api<Contact[]>("/contacts"),
        api<{ data: Deal[] }>("/deals?limit=100"),
        api<Pipeline[]>("/insights/pipeline"), api<Deal[]>("/insights/stale-deals?days=7"),
        api<{ won: number; lost: number; rate: number }>("/insights/win-rate"),
      ]);
      setCompanies(companyRows); setContacts(contactRows); setDeals(dealRows.data);
      setPipeline(pipelineRows); setStale(staleRows); setWinRate(win);
      setDemoMode(false);
    } catch {
      setCompanies(demoCompanies); setContacts(demoContacts); setDeals(demoDeals);
      setPipeline(demoPipeline as Pipeline[]); setStale(demoDeals.filter((item) => item.expected_close_date === "2026-12-01"));
      setWinRate(demoWinRate); setDemoMode(true);
    }
  }

  useEffect(() => { load().catch((error) => setToast(error.message)); }, []);

  const staleIds = useMemo(() => new Set(stale.map((deal) => deal.id)), [stale]);

  async function createDemo(kind: "deal" | "company" | "contact", data: Record<string, unknown>) {
    if (kind === "company") {
      const company: Company = {
        id: `c-${Date.now()}`, name: String(data.name), industry: String(data.industry || "General"),
        website: data.website ? String(data.website) : undefined, created_at: new Date().toISOString(),
      };
      setCompanies((current) => [company, ...current]);
      recordDemoRequest("POST", "/companies", data, company, 201);
    } else if (kind === "contact") {
      const contact: Contact = {
        id: `t-${Date.now()}`, company_id: String(data.company_id),
        first_name: String(data.first_name), last_name: String(data.last_name),
        email: String(data.email), phone: data.phone ? String(data.phone) : undefined,
      };
      setContacts((current) => [contact, ...current]);
      recordDemoRequest("POST", "/contacts", data, contact, 201);
    } else {
      const company = companies.find((item) => item.id === data.company_id);
      const contact = contacts.find((item) => item.id === data.contact_id);
      const created: Deal = {
        id: `d-${Date.now()}`, company_id: String(data.company_id), contact_id: String(data.contact_id),
        title: String(data.title), value: Number(data.value), stage: "lead",
        company_name: company?.name, first_name: contact?.first_name, last_name: contact?.last_name,
        expected_close_date: data.expected_close_date ? String(data.expected_close_date) : undefined,
      };
      setDeals((current) => [created, ...current]);
      recordDemoRequest("POST", "/deals", data, created, 201);
    }
  }

  async function moveDeal(deal: Deal, stage: Stage) {
    setToast("");
    try {
      if (demoMode) {
        const updated = { ...deal, stage };
        setDeals((current) => current.map((item) => item.id === deal.id ? updated : item));
        recordDemoRequest("PATCH", `/deals/${deal.id}/stage`, { stage }, updated);
      } else {
        await api(`/deals/${deal.id}/stage`, { method: "PATCH", body: JSON.stringify({ stage }) });
        await load();
      }
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Move failed");
    }
  }

  const totalValue = pipeline.reduce((sum, item) => sum + Number(item.total_value), 0);

  return (
    <main className="frontend">
      {toast && <div className="toast error" onClick={() => setToast("")}>{toast}</div>}
      <header className="page-header">
        <div><p className="eyebrow">Sales workspace</p><h1>Pipeline</h1></div>
        <div className="stats">
          <article><span>Pipeline value</span><strong>${totalValue.toLocaleString()}</strong></article>
          <article><span>Win rate</span><strong>{winRate.rate}%</strong></article>
          <article><span>Stale deals</span><strong>{stale.length}</strong></article>
        </div>
      </header>
      <Forms companies={companies} contacts={contacts} onCreated={load}
        onCreate={demoMode ? createDemo : undefined} />
      <section className="board">
        {stages.map((stage) => {
          const stageDeals = deals.filter((deal) => deal.stage === stage);
          return (
            <article className="column" key={stage}>
              <header><h2>{stage}</h2><span>{stageDeals.length}</span></header>
              {stageDeals.map((deal) => (
                <article className={`deal-card ${staleIds.has(deal.id) ? "stale" : ""}`} key={deal.id}>
                  <button className="deal-open" onClick={() => setSelected(deal.id)}>
                    <strong>{deal.title}</strong>
                    <span>{deal.company_name}</span>
                    <b>${Number(deal.value).toLocaleString()}</b>
                    <small>{deal.first_name} {deal.last_name}</small>
                  </button>
                  {nextStage[deal.stage].length > 0 && (
                    <span className="move-row">
                      <select defaultValue={nextStage[deal.stage][0]}
                        onChange={(event) => {
                          event.currentTarget.dataset.stage = event.target.value;
                        }}>
                        {nextStage[deal.stage].map((item) => <option key={item} value={item}>{item}</option>)}
                        {deal.stage === "proposal" && <option value="qualified">qualified (invalid)</option>}
                      </select>
                      <button onClick={(event) => {
                        const select = event.currentTarget.previousElementSibling as HTMLSelectElement;
                        moveDeal(deal, select.value as Stage);
                      }}>Move to next stage</button>
                    </span>
                  )}
                </article>
              ))}
            </article>
          );
        })}
      </section>
      {selected && (() => {
        const deal = deals.find((item) => item.id === selected);
        if (!deal) return null;
        const company = companies.find((item) => item.id === deal.company_id);
        const contact = contacts.find((item) => item.id === deal.contact_id);
        const detail = {
          ...deal,
          company: { name: company?.name ?? "Unknown company", industry: company?.industry, website: company?.website },
          contact: {
            first_name: contact?.first_name ?? deal.first_name ?? "",
            last_name: contact?.last_name ?? deal.last_name ?? "",
            email: contact?.email ?? "Not available", phone: contact?.phone,
          },
          recent_activities: activities[deal.id] ?? [],
        };
        return (
          <DealDrawer dealId={selected} onClose={() => setSelected(null)}
            initialDeal={demoMode ? detail : undefined}
            onAddActivity={demoMode ? async (type, description) => {
              const activity = {
                id: `a-${Date.now()}`, deal_id: deal.id, type: type as "call" | "email" | "meeting" | "note",
                description, created_at: new Date().toISOString(),
              };
              setActivities((current) => ({ ...current, [deal.id]: [activity, ...(current[deal.id] ?? [])] }));
              recordDemoRequest("POST", `/deals/${deal.id}/activities`, { type, description }, activity, 201);
            } : undefined} />
        );
      })()}
    </main>
  );
}
