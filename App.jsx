
import { useEffect, useState } from "react";
import { supabase, SESSIE } from "./lib/supabase";
import "./App.css";

function App() {
  const [connection, setConnection] = useState("loading");
  const [stats, setStats] = useState(null);
  const [actions, setActions] = useState([]);
  const [error, setError] = useState("");

  async function loadWorldData() {
    setConnection("loading");
    setError("");

    const [statsResult, actionsResult] = await Promise.all([
      supabase
        .from("stats")
        .select("*")
        .eq("sessie", SESSIE)
        .maybeSingle(),

      supabase
        .from("acties")
        .select("*")
        .eq("sessie", SESSIE)
        .order("created_at", { ascending: false })
        .limit(10)
    ]);

    if (statsResult.error || actionsResult.error) {
      setConnection("error");
      setError(
        statsResult.error?.message ||
        actionsResult.error?.message
      );
      return;
    }

    setStats(statsResult.data);
    setActions(actionsResult.data || []);
    setConnection("connected");
  }

  useEffect(() => {
    loadWorldData();

    const channel = supabase
      .channel("website-actions")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "acties"
        },
        () => {
          loadWorldData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const statusColor = {
    loading: "yellow",
    connected: "green",
    error: "red"
  };

  return (
    <div className="app">

      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">🏙️</div>
          <div>
            <h1>SHITY SKYLINES</h1>
            <span>CITY MANAGEMENT SYSTEM</span>
          </div>
        </div>

        <div className="header-right">
          <span className="session">SESSIE: {SESSIE}</span>
          <span className={`status ${statusColor[connection]}`}>
            ● {connection === "connected"
              ? "ONLINE"
              : connection === "loading"
              ? "VERBINDEN..."
              : "OFFLINE"}
          </span>
        </div>
      </header>

      <main className="dashboard">

        <section className="welcome">
          <div>
            <span className="eyebrow">CITY OVERVIEW</span>
            <h2>Stadsbeheer</h2>
            <p>
              Beheer je stad en bekijk de synchronisatie
              tussen Unity en de website.
            </p>
          </div>

          <button onClick={loadWorldData}>
            ↻ Vernieuwen
          </button>
        </section>

        <section className="stats-grid">

          <div className="stat-card">
            <span>DATABASE</span>
            <strong>
              {connection === "connected"
                ? "Verbonden"
                : connection === "loading"
                ? "Laden..."
                : "Fout"}
            </strong>
            <small>Supabase Cloud</small>
          </div>

          <div className="stat-card">
            <span>ACTIES</span>
            <strong>{actions.length}</strong>
            <small>Laatste 10 databaseacties</small>
          </div>

          <div className="stat-card">
            <span>UNITY SESSIE</span>
            <strong>{SESSIE}</strong>
            <small>Gedeelde wereld</small>
          </div>

        </section>

        {error && (
          <div className="error-box">
            <strong>Databasefout</strong>
            <p>{error}</p>
          </div>
        )}

        <section className="content-grid">

          <div className="panel map-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">WORLD VIEW</span>
                <h3>Stadsplattegrond</h3>
              </div>

              <span className="map-size">32 × 18</span>
            </div>

            <div className="map-placeholder">
              <div className="empty-map">
                {Array.from({ length: 32 * 18 }, (_, i) => (
                  <div
                    key={i}
                    className="tile"
                  />
                ))}
              </div>

              <p>
                De echte gebouwen en wegen worden
                in de volgende stap uit Unity/Supabase geladen.
              </p>
            </div>

            <div className="legend">
              <span><i className="empty-dot" /> Vrij</span>
              <span><i className="road-dot" /> Weg</span>
              <span><i className="building-dot" /> Gebouw</span>
            </div>
          </div>

          <div className="panel database-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">DATABASE</span>
                <h3>Verbindingen</h3>
              </div>
            </div>

            <div className="connection-row">
              <span>Supabase Cloud</span>
              <span className={`mini-status ${statusColor[connection]}`}>
                {connection === "connected"
                  ? "Verbonden"
                  : connection === "loading"
                  ? "Laden"
                  : "Fout"}
              </span>
            </div>

            <div className="connection-row">
              <span>Unity CityBridge</span>
              <span className="mini-status yellow">
                Nog te koppelen
              </span>
            </div>

            <div className="connection-row">
              <span>Realtime acties</span>
              <span className="mini-status">
                Luisteren
              </span>
            </div>

            <div className="session-box">
              <span>Actieve sessie</span>
              <strong>{SESSIE}</strong>
            </div>

          </div>

        </section>

        <section className="panel actions-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">ACTIVITY</span>
              <h3>Recente Unity-acties</h3>
            </div>
            <span className="map-size">{actions.length} resultaten</span>
          </div>

          {actions.length === 0 ? (
            <div className="empty-state">
              Nog geen acties gevonden voor deze sessie.
            </div>
          ) : (
            <div className="action-list">
              {actions.map((action) => (
                <div className="action-row" key={action.id}>
                  <div>
                    <strong>
                      {action.soort || "Onbekende actie"}
                    </strong>
                    <small>
                      {action.melding || "Geen melding"}
                    </small>
                  </div>

                  <span className="action-status">
                    {action.status || "Onbekend"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {stats && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">WORLD DATA</span>
                <h3>Statistieken uit Supabase</h3>
              </div>
            </div>

            <pre className="data-preview">
              {JSON.stringify(stats, null, 2)}
            </pre>
          </section>
        )}

        <footer>
          SHITY SKYLINES · UNITY × SUPABASE
        </footer>

      </main>
    </div>
  );
}

export default App;
