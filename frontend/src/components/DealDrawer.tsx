import { FormEvent, useEffect, useState } from "react";
import { api } from "../api/client";
import { Activity, Deal } from "../types";

type Detail = Deal & {
  company: { name: string; industry?: string; website?: string };
  contact: { first_name: string; last_name: string; email: string; phone?: string };
  recent_activities: Activity[];
};

type Props = {
  dealId: string;
  onClose: () => void;
  initialDeal?: Detail;
  onAddActivity?: (type: string, description: string) => Promise<void>;
};

export function DealDrawer({ dealId, onClose, initialDeal, onAddActivity }: Props) {
  const [deal, setDeal] = useState<Detail | null>(initialDeal ?? null);
  const [error, setError] = useState("");

  async function load() {
    if (initialDeal) {
      setDeal(initialDeal);
      return;
    }
    try { setDeal(await api<Detail>(`/deals/${dealId}`)); }
    catch (error) { setError(error instanceof Error ? error.message : "Failed"); }
  }

  useEffect(() => { load(); }, [dealId, initialDeal]);

  async function addActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const type = String(data.get("type"));
      const description = String(data.get("description"));
      if (onAddActivity) {
        await onAddActivity(type, description);
      } else {
        await api(`/deals/${dealId}/activities`, { method: "POST", body: JSON.stringify({
          type, description,
        }) });
      }
      event.currentTarget.reset(); await load();
    } catch (error) { setError(error instanceof Error ? error.message : "Failed"); }
  }

  return (
    <aside className="drawer">
      <button className="drawer-close" onClick={onClose}>Close</button>
      {error && <div className="toast error">{error}</div>}
      {!deal ? <p>Loading...</p> : <>
        <p className="eyebrow">Deal detail</p>
        <h2>{deal.title}</h2>
        <p className="value">${Number(deal.value).toLocaleString()}</p>
        <div className="detail-grid">
          <div><span>Company</span><strong>{deal.company.name}</strong></div>
          <div><span>Contact</span><strong>{deal.contact.first_name} {deal.contact.last_name}</strong></div>
          <div><span>Email</span><strong>{deal.contact.email}</strong></div>
          <div><span>Stage</span><strong>{deal.stage}</strong></div>
        </div>
        <h3>Activity timeline</h3>
        <div className="timeline">
          {deal.recent_activities.map((activity) => (
            <article key={activity.id}>
              <b>{activity.type}</b>
              <p>{activity.description}</p>
              <small>{new Date(activity.created_at).toLocaleString()}</small>
            </article>
          ))}
        </div>
        {!["won", "lost"].includes(deal.stage) && <form className="activity-form" onSubmit={addActivity}>
          <select name="type" required>
            <option value="call">Call</option><option value="email">Email</option>
            <option value="meeting">Meeting</option><option value="note">Note</option>
          </select>
          <input name="description" placeholder="Activity description" required />
          <button>Add activity</button>
        </form>}
      </>}
    </aside>
  );
}
