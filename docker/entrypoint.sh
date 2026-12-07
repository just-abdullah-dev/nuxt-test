#!/bin/sh
set -eu

PG_BIN=""
for dir in /usr/lib/postgresql/*/bin; do
  if [ -x "$dir/initdb" ]; then
    PG_BIN=$dir
    break
  fi
done
if [ -z "$PG_BIN" ]; then
  echo "PostgreSQL binaries were not installed" >&2
  exit 1
fi
PGDATA="${PGDATA:-/var/lib/postgresql/data}"
POSTGRES_USER="${POSTGRES_USER:-hostcry}"
POSTGRES_PASSWORD="${POSTGRES_PASSWORD:-hostcry}"
POSTGRES_DB="${POSTGRES_DB:-hostcry}"
export DATABASE_URL="${DATABASE_URL:-postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@127.0.0.1:5432/${POSTGRES_DB}}"
export PGHOST=/var/run/postgresql

mkdir -p /var/run/postgresql "$PGDATA"
chown -R postgres:postgres /var/run/postgresql "$PGDATA"
chmod 700 "$PGDATA"

if [ ! -s "$PGDATA/PG_VERSION" ]; then
  echo "No PostgreSQL data found. Creating a new database cluster."
  su -s /bin/sh postgres -c "$PG_BIN/initdb -D '$PGDATA' --username=postgres --auth-local=peer --auth-host=scram-sha-256"
  echo "listen_addresses = '127.0.0.1'" >> "$PGDATA/postgresql.conf"
  echo "unix_socket_directories = '/var/run/postgresql'" >> "$PGDATA/postgresql.conf"
  echo "host all all 127.0.0.1/32 scram-sha-256" >> "$PGDATA/pg_hba.conf"
else
  echo "Existing PostgreSQL data found. Keeping it and applying migrations."
fi

su -s /bin/sh postgres -c "$PG_BIN/pg_ctl -D '$PGDATA' -l /tmp/postgres.log start"

i=0
until su -s /bin/sh postgres -c "$PG_BIN/pg_isready -h /var/run/postgresql -q"; do
  i=$((i + 1))
  if [ "$i" -gt 30 ]; then
    echo "PostgreSQL did not start" >&2
    cat /tmp/postgres.log >&2 || true
    exit 1
  fi
  sleep 1
done

PGHOST=/var/run/postgresql \
POSTGRES_USER="$POSTGRES_USER" \
POSTGRES_PASSWORD="$POSTGRES_PASSWORD" \
POSTGRES_DB="$POSTGRES_DB" \
su -p -s /bin/sh postgres -c "/usr/local/bin/node /app/scripts/bootstrap-db.mjs"

cd /app
node scripts/migrate.mjs
node scripts/seed.mjs

stop_postgres() {
  su -s /bin/sh postgres -c "$PG_BIN/pg_ctl -D '$PGDATA' stop -m fast" || true
}
trap stop_postgres INT TERM

node .output/server/index.mjs &
app_pid=$!
wait "$app_pid"
status=$?
stop_postgres
exit "$status"
