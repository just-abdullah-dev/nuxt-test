# Nuxt — Coolify-friendly image.
# The server's Nixpacks image is Node 22.11 with no Python, so npm ci
# cannot install better-sqlite3. This image uses current Node 24 and
# compiles that module during the build.

FROM node:24-bookworm-slim AS builder

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Create the SQLite file inside this image and seed two rows.
# No hosted database and no account.
ENV SQLITE_PATH=/app/data/hostcry.sqlite \
    DB_CREATED_BY=dockerfile
RUN node scripts/seed.mjs

RUN npm run build


FROM node:24-bookworm-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    NITRO_HOST=0.0.0.0 \
    PORT=3000 \
    SQLITE_PATH=/app/data/hostcry.sqlite \
    DB_CREATED_BY=dockerfile

COPY --from=builder /app/.output ./.output
COPY --from=builder /app/node_modules/better-sqlite3 ./node_modules/better-sqlite3
COPY --from=builder /app/data ./data

RUN useradd --create-home --uid 10001 --shell /usr/sbin/nologin appuser \
    && chown -R appuser:appuser /app

USER appuser

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
