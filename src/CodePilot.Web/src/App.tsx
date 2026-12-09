import { useEffect, useState } from "react";
import { fetchApiHealth, type ApiHealth } from "./api";
import { brand } from "./brand";

type Status =
  | { kind: "loading" }
  | { kind: "ok"; data: ApiHealth }
  | { kind: "error" };

export function App() {
  const [status, setStatus] = useState<Status>({ kind: "loading" });

  useEffect(() => {
    let active = true;
    fetchApiHealth()
      .then((data) => {
        if (active) setStatus({ kind: "ok", data });
      })
      .catch(() => {
        if (active) setStatus({ kind: "error" });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="start">
      <header className="start__brand">
        <span className="start__logo" aria-hidden="true">
          CP
        </span>
        <div className="start__titles">
          <h1 className="start__name">{brand.name}</h1>
          <p className="start__slogan">{brand.slogan}</p>
        </div>
      </header>

      <p className="start__tagline">{brand.tagline}</p>

      <section className="start__status" aria-live="polite">
        {status.kind === "loading" && <span className="badge badge--muted">Checking API…</span>}
        {status.kind === "ok" && (
          <span className="badge badge--ok">
            API: {status.data.status} · {status.data.service}
          </span>
        )}
        {status.kind === "error" && <span className="badge badge--err">API unreachable</span>}
      </section>

      <footer className="start__footer">{brand.phaseNote}</footer>
    </main>
  );
}
