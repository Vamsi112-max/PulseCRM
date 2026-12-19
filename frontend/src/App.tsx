import { useEffect, useState } from "react";
import { TopBar, Mode } from "./components/TopBar";
import { FrontendView } from "./views/FrontendView/FrontendView";
import { BackendView } from "./views/BackendView/BackendView";

function readMode(): Mode {
  return window.location.hash === "#backend" ? "backend" : "frontend";
}

export default function App() {
  const [mode, setMode] = useState<Mode>(readMode);

  useEffect(() => {
    const update = () => setMode(readMode());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  function changeMode(next: Mode) {
    setMode(next);
    window.location.hash = next;
  }

  return (
    <div className={`app ${mode}`}>
      <TopBar mode={mode} onMode={changeMode} />
      <div hidden={mode !== "frontend"}><FrontendView /></div>
      {mode === "backend" && <BackendView />}
    </div>
  );
}
