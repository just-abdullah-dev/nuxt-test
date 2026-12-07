# Nuxt + PostgreSQL in one image.
# First boot creates the cluster. A later boot keeps /var/lib/postgresql/data
# and applies any new files in db/migrations.
# Mount a persistent volume on /var/lib/postgresql/data so a new deploy
# keeps the database from the previous container.

FROM node:24-bookworm-slim AS builder

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build


FROM node:24-bookworm-slim AS runtime

WORKDIR /app

RUN printf '#!/bin/sh\nexit 101\n' > /usr/sbin/policy-rc.d \
    && chmod +x /usr/sbin/policy-rc.d \
    && apt-get update \
    && apt-get install -y --no-install-recommends postgresql util-linux \
    && rm -rf /var/lib/apt/lists/* \
    && rm /usr/sbin/policy-rc.d

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    NITRO_HOST=0.0.0.0 \
    PORT=3000 \
    PGDATA=/var/lib/postgresql/data \
    POSTGRES_USER=hostcry \
    POSTGRES_PASSWORD=hostcry \
    POSTGRES_DB=hostcry \
    DATABASE_URL=postgresql://hostcry:hostcry@127.0.0.1:5432/hostcry

COPY --from=builder /app/.output ./.output
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/db ./db
COPY docker/entrypoint.sh /entrypoint.sh
RUN sed -i 's/\r$//' /entrypoint.sh && chmod +x /entrypoint.sh

EXPOSE 3000

CMD ["/entrypoint.sh"]
