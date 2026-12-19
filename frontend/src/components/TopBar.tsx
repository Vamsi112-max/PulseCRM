export type Mode = "frontend" | "backend";

export function TopBar({ mode, onMode }: { mode: Mode; onMode: (mode: Mode) => void }) {
  return (
    <nav className="topbar">
      <div className="brand"><span>Pulse</span>CRM</div>
      <div className="mode-toggle">
        <button className={mode === "frontend" ? "active" : ""} onClick={() => onMode("frontend")}>
          Frontend
        </button>
        <button className={mode === "backend" ? "active" : ""} onClick={() => onMode("backend")}>
          Backend
        </button>
      </div>
      <span className="environment">{mode === "frontend" ? "Demo data · local state" : "Inspector · live requests"}</span>
    </nav>
  );
}
