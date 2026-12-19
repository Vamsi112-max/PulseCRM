import { FormEvent, useState } from "react";
import { api } from "../api/client";
import { Company, Contact } from "../types";

type Props = {
  companies: Company[];
  contacts: Contact[];
  onCreated: () => void;
  onCreate?: (kind: "deal" | "company" | "contact", data: Record<string, unknown>) => Promise<void>;
};

export function Forms({ companies, contacts, onCreated, onCreate }: Props) {
  const [kind, setKind] = useState("deal");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    const data = new FormData(event.currentTarget);
    try {
      if (onCreate) {
        const values = Object.fromEntries(data.entries());
        await onCreate(kind as "deal" | "company" | "contact", values);
      } else if (kind === "company") {
        await api("/companies", { method: "POST", body: JSON.stringify({
          name: data.get("name"), industry: data.get("industry"), website: data.get("website") || null,
        }) });
      } else if (kind === "contact") {
        await api("/contacts", { method: "POST", body: JSON.stringify({
          company_id: data.get("company_id"), first_name: data.get("first_name"),
          last_name: data.get("last_name"), email: data.get("email"), phone: data.get("phone") || null,
        }) });
      } else {
        await api("/deals", { method: "POST", body: JSON.stringify({
          company_id: data.get("company_id"), contact_id: data.get("contact_id"),
          title: data.get("title"), value: Number(data.get("value")),
          expected_close_date: data.get("expected_close_date") || null,
        }) });
      }
      event.currentTarget.reset(); onCreated(); setMessage("Created");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed");
    } finally { setBusy(false); }
  }

  return (
    <section className="create-panel">
      <div className="segmented">
        {["deal", "company", "contact"].map((item) => (
          <button key={item} className={kind === item ? "active" : ""} onClick={() => setKind(item)}>
            {item[0].toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>
      <form onSubmit={submit}>
        {kind === "company" && <>
          <input name="name" placeholder="Company name" required />
          <input name="industry" placeholder="Industry" />
          <input name="website" placeholder="https://..." type="url" />
        </>}
        {kind === "contact" && <>
          <select name="company_id" required><option value="">Company</option>{companies.map((c) =>
            <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <input name="first_name" placeholder="First name" required />
          <input name="last_name" placeholder="Last name" required />
          <input name="email" placeholder="Email" type="email" required />
          <input name="phone" placeholder="Phone" />
        </>}
        {kind === "deal" && <>
          <select name="company_id" required><option value="">Company</option>{companies.map((c) =>
            <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select name="contact_id" required><option value="">Contact</option>{contacts.map((c) =>
            <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}</select>
          <input name="title" placeholder="Deal title" required />
          <input name="value" placeholder="Value" type="number" min="0" step=".01" required />
          <input name="expected_close_date" type="date" />
        </>}
        <button disabled={busy}>{busy ? "Saving..." : `Create ${kind}`}</button>
        {message && <span className="form-message">{message}</span>}
      </form>
    </section>
  );
}
