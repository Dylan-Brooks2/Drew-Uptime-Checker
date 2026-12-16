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
insertSite.run("Test: Delayed Website", "https://httpbin.org/delay/2");
insertSite.run("Test: Server Error", "https://httpbin.org/status/500");
insertSite.run("Test: Non-Existent Domain", "https://this-site-does-not-exist-12345.com");
insertSite.run("Test: No-Response", "https://10.255.255.1");

export default db;
