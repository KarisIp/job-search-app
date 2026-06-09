const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'jobtracker.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id TEXT,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT,
    url TEXT,
    salary TEXT,
    description TEXT,
    status TEXT DEFAULT 'Applied',
    notes TEXT,
    applied_date TEXT DEFAULT (date('now')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )
`);

module.exports = db;
