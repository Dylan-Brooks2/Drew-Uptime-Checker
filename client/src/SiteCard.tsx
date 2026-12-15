import { useEffect, useState } from 'react';
import type { Site, Check } from './types';

const SLOW_MS = 1000;

function getColor(check: Check) {
    if (check.is_up === 0) {
        return "down";
    } 

    if (check.response_ms !== null && check.response_ms > SLOW_MS) {
        return "slow";
    }

    return "up";
}

function getTooltip(check: Check) {
    const time = new Date(check.checked_at).toLocaleTimeString();

    if (check.is_up === 0) {
        return `${time} · DOWN`;
    }

    return `${time} · ${check.status_code} · ${check.response_ms} ms`;
}

export default function SiteCard({ site, onDelete }: { site: Site; onDelete: (id: number) => void }) {
    const [checks, setChecks] = useState<Check[]>([]);

    useEffect(() => {
        function load() {
            fetch(`http://localhost:3000/api/sites/${site.id}/checks`)
                .then(res => res.json())
                .then(data => setChecks(data));
        }

        load();
        const id = setInterval(load, 60000);

        return () => clearInterval(id);
    }, [site.id]);

    const upCount = checks.filter(check => check.is_up === 1).length;
    const uptime = checks.length > 0 ? (upCount / checks.length * 100).toFixed(1) : null;

    return (
        <div>
            {site.name}{" "}
            {site.is_up ? "UP" : "DOWN"}{" "}
            {site.response_ms ? `${site.response_ms} ms` : null}{" "}
            {uptime ? `${uptime}% uptime` : null}{" "}
            <button onClick={() => onDelete(site.id)}>Remove</button>

            <div className="cells">
                {[...checks].reverse().map(check => (
                    <div title={getTooltip(check)} key={check.id} className={`cell ${getColor(check)}`}></div>
                ))}
            </div>
        </div>
    );
}
