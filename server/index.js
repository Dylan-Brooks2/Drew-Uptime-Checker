import express from "express";
import cors from "cors";
import db from "./db.js";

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

app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
