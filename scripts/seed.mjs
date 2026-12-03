import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'

const dbPath = process.env.SQLITE_PATH
  || fileURLToPath(new URL('../data/hostcry.sqlite', import.meta.url))
const createdBy = process.env.DB_CREATED_BY || 'local'

mkdirSync(dirname(dbPath), { recursive: true })

const db = new Database(dbPath)
db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author TEXT NOT NULL,
    body TEXT NOT NULL,
    source TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`)

const count = db.prepare('SELECT COUNT(*) AS n FROM notes').get().n
if (count === 0) {
  const insert = db.prepare(
    'INSERT INTO notes (author, body, source) VALUES (?, ?, ?)',
  )
  insert.run(
    'HostCry',
    'This row was seeded when the database file was created.',
    'seed',
  )
  insert.run(
    'Abdullah',
    'Add a row from the page to prove the app can write.',
    'seed',
  )
}

db.prepare(
  'INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
).run('created_by', createdBy)

db.close()
console.log(`Seeded ${dbPath} (${createdBy})`)
