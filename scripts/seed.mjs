import pg from 'pg'

const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()

const count = await client.query('SELECT COUNT(*)::int AS n FROM notes')
if (count.rows[0].n === 0) {
  await client.query(
    `INSERT INTO notes (author, body, source) VALUES
      ($1, $2, 'seed'),
      ($3, $4, 'seed')`,
    [
      'HostCry',
      'PostgreSQL was created by this container. This row was seeded on first boot.',
      'Abdullah',
      'Add a row from the page to prove the app can write to PostgreSQL.',
    ],
  )
  console.log('Seeded notes')
}
else {
  console.log('Notes already exist, seed skipped')
}

await client.end()
