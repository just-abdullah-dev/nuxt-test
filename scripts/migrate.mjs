import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const migrationsDir = fileURLToPath(new URL('../db/migrations/', import.meta.url))
const client = new pg.Client({ connectionString: process.env.DATABASE_URL })

await client.connect()
await client.query(`
  CREATE TABLE IF NOT EXISTS schema_migrations (
    version text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )
`)

const files = (await readdir(migrationsDir))
  .filter(name => name.endsWith('.sql'))
  .sort()

for (const file of files) {
  const applied = await client.query(
    'SELECT 1 FROM schema_migrations WHERE version = $1',
    [file],
  )
  if (applied.rowCount) {
    console.log(`Migration already applied: ${file}`)
    continue
  }

  const sql = await readFile(join(migrationsDir, file), 'utf8')
  await client.query('BEGIN')
  try {
    await client.query(sql)
    await client.query(
      'INSERT INTO schema_migrations (version) VALUES ($1)',
      [file],
    )
    await client.query('COMMIT')
    console.log(`Applied migration: ${file}`)
  }
  catch (error) {
    await client.query('ROLLBACK')
    throw error
  }
}

await client.end()
