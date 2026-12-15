import { useEffect, useState, type FormEvent } from 'react';
import type { Site } from './types';
import SiteCard from './SiteCard';
import './App.css';

function App() {
  const [sites, setSites] = useState<Site[]>([]);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    function load() {
      fetch("http://localhost:3000/api/status")
        .then(res => res.json())
        .then(data => setSites(data));
    }

    load();
    const id = setInterval(load, 60000);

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

  return (
    <>
      <h1>Drew Uptime Checker</h1>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Site name" value={name} onChange={e => setName(e.target.value)} required />
        <input type="text" placeholder="Site URL" value={url} onChange={e => setUrl(e.target.value)} required />
        <button type="submit">Add</button>
      </form>

      {error ? <p className="error">{error}</p> : null}

      <div>
        {sites.map(site => (
          <SiteCard key={site.id} site={site} onDelete={handleDelete}></SiteCard>
        ))}
      </div>
    </>
  )
}

export default App;
