import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import Database from 'better-sqlite3'
import { createError } from 'h3'

function dbPath() {
  return process.env.SQLITE_PATH || join(process.cwd(), 'data', 'hostcry.sqlite')
}

function openNotesDb() {
  const path = dbPath()
  mkdirSync(dirname(path), { recursive: true })
  const db = new Database(path)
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
    db.prepare(
      'INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO NOTHING',
    ).run('created_by', process.env.DB_CREATED_BY || 'runtime')
  }

  return db
}

export function listNotes() {
  const db = openNotesDb()
  const notes = db.prepare(
    'SELECT id, author, body, source, created_at FROM notes ORDER BY id',
  ).all()
  const created = db.prepare(
    'SELECT value FROM meta WHERE key = ?',
  ).get('created_by')
  db.close()
  return {
    path: dbPath(),
    createdBy: created?.value || 'unknown',
    notes,
  }
}

export function addNote(author, body) {
  const name = String(author || '').trim().slice(0, 80)
  const text = String(body || '').trim().slice(0, 280)
  if (!name || !text) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Name and note are required.',
    })
  }
  const db = openNotesDb()
  const result = db.prepare(
    'INSERT INTO notes (author, body, source) VALUES (?, ?, ?)',
  ).run(name, text, 'web')
  db.close()
  return { id: Number(result.lastInsertRowid) }
}
