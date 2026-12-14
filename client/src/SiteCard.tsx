import { useEffect, useState } from 'react';
import type { Site, Check } from './types';

export default function SiteCard({ site }: { site: Site }) {
    const [checks, setChecks] = useState<Check[]>([]);

    useEffect(() => {
        fetch(`http://localhost:3000/api/sites/${site.id}/checks`)
            .then(res => res.json())
            .then(data => setChecks(data));
    }, [site.id]);

    return (
        <div>
            {site.name}{" "}
            {site.is_up ? "UP" : "DOWN"}{" "}
            {site.response_ms ? `${site.response_ms} ms` : null}

            <div className="cells">
                {checks.map(check => (
                    <div key={check.id} className="cell"></div>
                ))}
            </div>
        </div>
    );
}
