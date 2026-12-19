import { FormEvent, useEffect, useMemo, useState } from "react";
import { api, API_URL } from "../../api/client";
import {
  demoEndpoints, demoSchema, demoTables, getDemoRequests,
} from "../../data/demoData";
import { useSSE } from "../../hooks/useSSE";
import { RequestRecord } from "../../types";

type Endpoint = { method: string; path: string; description: string };
type Table = { table: string; count: number; latest: Record<string, unknown>[] };
type Schema = {
  tables: Array<{ table_name: string; column_name: string; data_type: string; is_nullable: string; enum_type: string }>;
  foreignKeys: Array<{ table_name: string; column_name: string; foreign_table: string; foreign_column: string }>;
};

const flow = ["Client", "Route", "Zod Validation", "Controller", "Service", "PostgreSQL", "Response"];
const pipelineMap = ["Route", "Validation", "Controller", "Service", "SQL", "Response"];

function RequestLog({ onSelect }: { onSelect: (record: RequestRecord) => void }) {
  const stream = useSSE<RequestRecord>("/dev/requests/stream");
  const [initial, setInitial] = useState<RequestRecord[]>([]);
  const [selected, setSelected] = useState<RequestRecord | null>(null);

  useEffect(() => {
    api<RequestRecord[]>("/dev/requests")
      .then((records) => setInitial([...getDemoRequests(), ...records]))
      .catch(() => setInitial(getDemoRequests()));
  }, []);

  const records = useMemo(() => {
    const combined = [...stream, ...initial];
    const ids = new Set<string>();
    return combined.filter((record) => {
      if (ids.has(record.id)) return false;
      ids.add(record.id); return true;
    });
  }, [stream, initial]);

  useEffect(() => {
    if (!selected && records[0]) {
      setSelected(records[0]);
      onSelect(records[0]);
    }
  }, [records, selected, onSelect]);

  return (
    <section className="panel request-panel">
      <header><h2>Live Request Log</h2><span>{records.length} requests</span></header>
      <div className="request-table">
        <table><thead><tr><th>Method</th><th>Path</th><th>Status</th><th>Duration</th></tr></thead>
          <tbody>{records.map((record) => (
            <tr key={record.id} onClick={() => { setSelected(record); onSelect(record); }}
              className={selected?.id === record.id ? "selected" : ""}>
              <td><span className={`method ${record.method.toLowerCase()}`}>{record.method}</span></td>
              <td>{record.path}</td>
              <td><span className={record.statusCode < 400 ? "ok" : "bad"}>{record.statusCode}</span></td>
              <td>{record.durationMs}ms</td>
            </tr>
          ))}</tbody></table>
      </div>
      {selected && <div className="request-detail">
        <div><b>Request body</b><pre>{JSON.stringify(selected.body, null, 2)}</pre></div>
        <div><b>Response body</b><pre>{JSON.stringify(selected.responseBody, null, 2)}</pre></div>
        <div><b>SQL queries</b>{selected.sql.map((sql, index) =>
          <pre key={index}>{sql.text}\nparams: {JSON.stringify(sql.params)}\n{sql.durationMs.toFixed(2)}ms</pre>)}</div>
      </div>}
    </section>
  );
}

function FlowDiagram({ selected }: { selected: RequestRecord | null }) {
  const pipeline = selected?.pipeline ?? [];
  const failed = selected && selected.statusCode >= 400;
  const errorCode = selected && typeof selected.responseBody === "object" &&
    selected.responseBody !== null && "error" in selected.responseBody
    ? (selected.responseBody as { error?: { code?: string } }).error?.code
    : undefined;
  const failedStep = errorCode === "VALIDATION_ERROR" ? "Zod Validation"
    : errorCode === "INTERNAL_ERROR" ? "PostgreSQL" : "Service";
  const active = (label: string) => {
    if (label === "Client") return Boolean(selected);
    const mapped = pipelineMap[flow.indexOf(label) - 1];
    return pipeline.includes(mapped);
  };
  return (
    <section className="panel flow-panel">
      <header><h2>Request Flow</h2><span>{selected ? `${selected.method} ${selected.path}` : "Waiting"}</span></header>
      <div className="flow">
        {flow.map((label, index) => (
          <div key={label} className={`flow-step ${active(label) ? "active" : ""} ${
            failed && label === failedStep ? "failed" : ""}`}>
            <span>{index + 1}</span><b>{label}</b>
          </div>
        ))}
      </div>
      {selected && <p className={failed ? "failure" : "success"}>
        {failed ? `Failed with ${selected.statusCode}` : `Completed with ${selected.statusCode}`}
      </p>}
    </section>
  );
}

function DatabaseView() {
  const [tables, setTables] = useState<Table[]>([]);
  const [schema, setSchema] = useState<Schema | null>(null);
  useEffect(() => {
    Promise.all([api<Table[]>("/dev/tables"), api<Schema>("/dev/schema")])
      .then(([tableRows, schemaRows]) => { setTables(tableRows); setSchema(schemaRows); })
      .catch(() => { setTables(demoTables); setSchema(demoSchema); });
  }, []);

  const columns = (name: string) => schema?.tables.filter((column) => column.table_name === name) ?? [];
  return (
    <section className="panel db-panel">
      <header><h2>Database View</h2><span>Live PostgreSQL state</span></header>
      <div className="db-grid">
        {tables.map((table) => (
          <article key={table.table}>
            <header><h3>{table.table}</h3><b>{table.count} rows</b></header>
            <div className="columns">{columns(table.table).map((column) =>
              <span key={column.column_name}>{column.column_name} <small>{column.enum_type || column.data_type}</small></span>)}</div>
            <pre>{JSON.stringify(table.latest[0] ?? {}, null, 2)}</pre>
          </article>
        ))}
      </div>
      {schema && <div className="relations">
        {schema.foreignKeys.map((fk, index) =>
          <span key={index}>{fk.table_name}.{fk.column_name} → {fk.foreign_table}.{fk.foreign_column}</span>)}
      </div>}
    </section>
  );
}

function EndpointExplorer() {
  const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
  const [endpoint, setEndpoint] = useState<Endpoint | null>(null);
  const [path, setPath] = useState("");
  const [body, setBody] = useState("{}");
  const [response, setResponse] = useState("");

  useEffect(() => {
    api<Endpoint[]>("/dev/endpoints").then(setEndpoints).catch(() => setEndpoints(demoEndpoints));
  }, []);

  function choose(item: Endpoint) {
    setEndpoint(item); setPath(item.path); setBody("{}"); setResponse("");
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (!endpoint) return;
    const options: RequestInit = { method: endpoint.method, headers: { "Content-Type": "application/json" } };
    if (!["GET", "DELETE"].includes(endpoint.method)) options.body = body;
    try {
      const result = await fetch(`${API_URL}${path}`, options);
      const text = await result.text();
      setResponse(`${result.status} ${result.statusText}\n${text}`);
    } catch (error) {
      setResponse(`${error instanceof Error ? error.message : "Failed"}\n\nDemo response: ${
        JSON.stringify({ ok: true, message: "This request was simulated because PostgreSQL is offline" }, null, 2)
      }`);
    }
  }

  return (
    <section className="panel explorer-panel">
      <header><h2>Endpoint Explorer</h2><span>Try it — every call is logged</span></header>
      <div className="explorer">
        <div className="endpoint-list">{endpoints.map((item) =>
          <button key={`${item.method}-${item.path}`} onClick={() => choose(item)}>
            <span className={`method ${item.method.toLowerCase()}`}>{item.method}</span>{item.path}
          </button>)}</div>
        <form onSubmit={send}>
          <input value={path} onChange={(event) => setPath(event.target.value)} placeholder="/path" />
          <textarea value={body} onChange={(event) => setBody(event.target.value)} />
          <button disabled={!endpoint}>Send request</button>
          <pre>{response || "Select an endpoint and try it."}</pre>
        </form>
      </div>
    </section>
  );
}

export function BackendView() {
  const [selected, setSelected] = useState<RequestRecord | null>(null);
  return (
    <main className="backend">
      <section className="backend-grid">
        <RequestLog onSelect={setSelected} />
        <FlowDiagram selected={selected} />
        <DatabaseView />
        <EndpointExplorer />
      </section>
      <section className="panel state-machine">
        <header><h2>Stage State Machine</h2><span>Backend-enforced transitions</span></header>
        <div className="state-flow">
          <b>lead</b><span>→</span><b>qualified</b><span>→</span><b>proposal</b>
          <span>→</span><b>won</b><span>or</span><b>lost</b>
        </div>
        <p>Only forward moves are allowed. Won/lost deals reject new activities.</p>
      </section>
    </main>
  );
}
