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

app.post("/api/sites", (req, res) => {
	const { name, url } = req.body;

	if (!name || !url) {
		return res.status(400).json({ error: "Name and url are required"});
	}

	try {
		const info = db.prepare("INSERT INTO sites (name, url) VALUES (?, ?)").run(name, url);
		return res.status(201).json({ id: info.lastInsertRowid, name, url });
	} catch(err) {
		if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
			return res.status(409).json({ error: "Site already exists" });
		}
		console.error("Database insert failed:", err);
		return res.status(500).json({ error: "Could not add site" });
	}
});

app.delete("/api/sites/:id", (req, res) => {
	const siteId = Number(req.params.id);

	db.prepare("DELETE FROM checks WHERE site_id = ?").run(siteId);
	const info = db.prepare("DELETE FROM sites WHERE id = ?").run(siteId);

	if (info.changes === 0) {
		return res.status(404).json({ error: "Site not found" });
	}

	res.status(204).end();
});

checkAllSites();
setInterval(checkAllSites, 60000);

app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
