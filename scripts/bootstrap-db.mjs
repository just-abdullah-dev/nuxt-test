import pg from 'pg'

const user = process.env.POSTGRES_USER || 'hostcry'
const password = process.env.POSTGRES_PASSWORD || 'hostcry'
const database = process.env.POSTGRES_DB || 'hostcry'

if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(user) || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(database)) {
  throw new Error('POSTGRES_USER and POSTGRES_DB must be simple identifiers')
}

function literal(value) {
  return `'${String(value).replaceAll("'", "''")}'`
}

const client = new pg.Client({
  host: process.env.PGHOST || '/var/run/postgresql',
  user: 'postgres',
  database: 'postgres',
})

await client.connect()

const role = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [user])
if (role.rowCount) {
  await client.query(`ALTER ROLE ${user} WITH LOGIN PASSWORD ${literal(password)}`)
  console.log(`Updated password for role ${user}`)
}
else {
  await client.query(`CREATE ROLE ${user} LOGIN PASSWORD ${literal(password)}`)
  console.log(`Created role ${user}`)
}

const existing = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [database])
if (!existing.rowCount) {
  await client.query(`CREATE DATABASE ${database} OWNER ${user}`)
  console.log(`Created database ${database}`)
}
else {
  console.log(`Database ${database} already exists`)
}

await client.end()
