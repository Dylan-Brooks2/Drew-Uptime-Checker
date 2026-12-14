import { useEffect, useState } from 'react';
import type { Site } from './types';
import SiteCard from './SiteCard';
import './App.css';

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

      <div>
        {sites.map(site => (
          <SiteCard key={site.id} site={site}></SiteCard>
        ))}
      </div>
    </>
  )
}

export default App
