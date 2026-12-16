import { useEffect, useState, type FormEvent } from 'react';
import type { Site } from './types';
import SiteCard from './SiteCard';
import './App.css';

function App() {
  const [sites, setSites] = useState<Site[]>([]);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    function load() {
      fetch("http://localhost:3000/api/status")
        .then(res => res.json())
        .then(data => {
          setSites(data);
          setLoading(false);
          setLoadError("");
        })
        .catch(() => {
          setLoading(false);
          setLoadError("Can't reach the server. Is the backend running?");
        });
    }

    load();
    const id = setInterval(load, 30000);

    return () => clearInterval(id);
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    fetch("http://localhost:3000/api/sites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, url }),
    })
      .then(async res => {
        const data = await res.json();

        if (res.ok) {
          setSites([...sites, data]);
          setName("");
          setUrl("");
          setError("");
        } else {
          setError(data.error);
        }
      });
  }

  function handleDelete(id: number) {
    fetch(`http://localhost:3000/api/sites/${id}`, { method: "DELETE" })
      .then(res => {
        if (res.ok) {
          setSites(sites.filter(site => site.id !== id));
        }
      });
  }

  // Sites whose latest check failed. "=== 0" so brand-new sites with no checks yet don't count.
  const downSites = sites.filter(site => site.is_up === 0);
  // Everything else: up, or pending (no checks yet)
  const okSites = sites.filter(site => site.is_up !== 0);

  return (
    <>
      {/* Full-width header; .header-inner keeps its content lined up with the page column */}
      <header className="header">
        <div className="header-inner">
          <img
            className="logo"
            src="https://cdn.freebiesupply.com/logos/large/2x/drew-rangers-2-logo-svg-vector.svg"
            alt="Drew University logo"
          />
          <div>
            <h1>Drew Uptime Checker</h1>
            <p className="subtitle">Live status of Drew University websites, checked every 30 seconds</p>
          </div>
        </div>
      </header>

      <main className="container">
        <form className="add-form" onSubmit={handleSubmit}>
          <input type="text" placeholder="Site name" value={name} onChange={e => setName(e.target.value)} required />
          <input type="text" placeholder="https://sitename.com" value={url} onChange={e => setUrl(e.target.value)} required />
          <button type="submit">Add</button>
        </form>

        {error ? <p className="error">{error}</p> : null}

        {loading ? (
          <p className="status-message">Loading sites...</p>
        ) : loadError ? (
          <p className="error">{loadError}</p>
        ) : (
          <>
            {downSites.length > 0 ? (
              <div className="banner banner-down">
                ⚠ {downSites.length} {downSites.length === 1 ? "site is" : "sites are"} down right now:{" "}
                <strong>{downSites.map(site => site.name).join(", ")}</strong>
              </div>
            ) : sites.length > 0 ? (
              <div className="banner banner-ok">✓ All systems operational</div>
            ) : null}

            {/* Down sites get their own section at the top, since they need attention */}
            {downSites.length > 0 ? (
              <section>
                <h2 className="section-title section-down">Needs attention</h2>
                <div className="sites">
                  {downSites.map(site => (
                    <SiteCard key={site.id} site={site} onDelete={handleDelete} />
                  ))}
                </div>
              </section>
            ) : null}

            {okSites.length > 0 ? (
              <section>
                {/* Only label this section when there's a "Needs attention" one above it */}
                {downSites.length > 0 ? <h2 className="section-title">Operational</h2> : null}
                <div className="sites">
                  {okSites.map(site => (
                    <SiteCard key={site.id} site={site} onDelete={handleDelete} />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
      </main>
    </>
  )
}

export default App;
