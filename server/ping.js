import db from "./db.js";

export async function pingSite(url) {
    const start = performance.now();

    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
        const responseMs = Math.round(performance.now() - start);

        return { isUp: response.ok, responseMs: responseMs, statusCode: response.status};
    } catch (err) {
        console.error(`Ping failed for ${url}: ${err.message}`);
        return { isUp: false, responseMs: null, statusCode: null };
    }
}

const insertCheck = db.prepare(`
        INSERT INTO checks (site_id, checked_at, is_up, response_ms, status_code)
        VALUES (?, ?, ?, ?, ?)
    `);

export async function checkSite(site) {
    const result = await pingSite(site.url);

    insertCheck.run(
        site.id, 
        new Date().toISOString(),
        result.isUp ? 1 : 0,
        result.responseMs,
        result.statusCode
    );

    return result;
}

export async function checkAllSites() {
    const sites = db.prepare("SELECT * FROM sites").all();

    // Check every site at the same time instead of one by one,
    // so a full round takes at most ~10s (the timeout) no matter how many sites there are.
    await Promise.all(sites.map(site => checkSite(site)));

    console.log(`Checked ${sites.length} sites at ${new Date().toLocaleTimeString()}`);
}

