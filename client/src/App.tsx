import { useEffect, useState } from 'react'
import './App.css'

type Site = {
  id: number;
  name: string;
  url: string;
  is_up?: number;
  response_ms?: number | null;
  status_code?: number | null;
  checked_at?: string;
};

function App() {
  const [sites, setSites] = useState<Site[]>([]);

  useEffect(() => {
    fetch("http://localhost:3000/api/status")
      .then(res => res.json())
      .then(data => {
        console.log(data);
        setSites(data);
  });
  }, []);

  return (
    <>
      <h1>Drew Uptime Checker</h1>

      <ul>
        {sites.map(site => (
          <li key={site.id}> 
            {site.name}{" "}
            {site.is_up ? "UP" : "DOWN"}{" "}
            {site.response_ms ? `${site.response_ms} ms` : null}          </li>
        ))}
      </ul>
    </>
  )
}

export default App
