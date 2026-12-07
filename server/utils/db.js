import pg from 'pg'
import { createError } from 'h3'

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
})

export async function listNotes() {
  const notes = await pool.query(
    'SELECT id, author, body, source, created_at FROM notes ORDER BY id',
  )
  const info = await pool.query(
    'SELECT version() AS version, current_database() AS database',
  )
  const migrations = await pool.query(
    'SELECT version FROM schema_migrations ORDER BY version',
  )

  return {
    engine: 'postgresql',
    database: info.rows[0].database,
    version: info.rows[0].version,
    migrations: migrations.rows.map(row => row.version),
    notes: notes.rows.map(row => ({
      ...row,
      created_at: row.created_at instanceof Date
        ? row.created_at.toISOString()
        : row.created_at,
    })),
  }
}

export async function addNote(author, body) {
  const name = String(author || '').trim().slice(0, 80)
  const text = String(body || '').trim().slice(0, 280)
  if (!name || !text) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Name and note are required.',
    })
  }

  const result = await pool.query(
    `INSERT INTO notes (author, body, source)
     VALUES ($1, $2, 'web')
     RETURNING id`,
    [name, text],
  )
  return { id: result.rows[0].id }
}
