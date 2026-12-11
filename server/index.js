import express from "express";
import cors from "cors";
import db from "./db.js";
import { checkAllSites } from "./ping.js";

const app = express();
app.use(cors());
app.use(express.json());
const PORT = 3000;

app.get("/api/health", (req, res) => {
	res.json({ status: "ok" });
});

app.get("/api/sites", (req, res) => {
	const sites = db.prepare("SELECT * FROM sites").all();
	
	res.json(sites);
});

app.get("/api/status", (req, res) => {
	const sites = db.prepare("SELECT * FROM sites").all();
	const results = [];

	for (const site of sites) {
		const latestCheck = db.prepare(`
				SELECT * FROM checks
				WHERE site_id = ?
				ORDER BY checked_at DESC
				LIMIT 1
			`).get(site.id);
		results.push({ ...latestCheck, ...site });
	}
	res.json(results);
});

app.get("/api/sites/:id/checks", (req, res) => {
	const siteId = Number(req.params.id);

	const checks = db.prepare(`
		SELECT * FROM checks
		WHERE site_id = ?
		ORDER BY checked_at DESC
		LIMIT 30
		`).all(siteId);
	
	res.json(checks);
});

checkAllSites();
setInterval(checkAllSites, 60000);

app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
