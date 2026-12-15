import Database from "better-sqlite3";

const db = new Database("sites.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS sites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        url TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS checks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        site_id INTEGER NOT NULL REFERENCES sites(id),
        checked_at TEXT NOT NULL, 
        is_up INTEGER NOT NULL,
        response_ms INTEGER,
        status_code INTEGER
    );
`);

const insertSite = db.prepare("INSERT OR IGNORE INTO sites (name, url) VALUES (?, ?)");
insertSite.run("Moodle", "https://moodle.drew.edu/");
insertSite.run("Treehouse", "https://www.drew.edu/home/");
insertSite.run("Google Classroom", "https://www.classroom.google.com");
insertSite.run("Health Portal", "http://drew.studenthealthportal.com/");
insertSite.run("Handshake", "https://joinhandshake.com");

export default db;