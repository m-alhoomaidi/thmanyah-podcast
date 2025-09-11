FROM node:20.8.1-alpine3.18 AS deps
ENV APP_DIR=/var/www/app
WORKDIR ${APP_DIR}

RUN apk add --no-cache openssl \
 && npm install -g corepack yarn \
 && corepack enable \
 && corepack prepare pnpm@latest --activate

COPY apps/discovery/package.json apps/discovery/pnpm-lock.yaml ./

WORKDIR /var/www
RUN mkdir -p libs
COPY libs/backend-core ./libs/backend-core

WORKDIR /var/www/libs/backend-core
RUN yarn install --frozen-lockfile && yarn build

WORKDIR ${APP_DIR}
RUN sed -i 's|file:../../libs/backend-core|file:../libs/backend-core|g' package.json
RUN pnpm install --no-frozen-lockfile

FROM node:20.8.1-alpine3.18 AS builder
ENV APP_DIR=/var/www/app
WORKDIR ${APP_DIR}

COPY --from=deps ${APP_DIR}/node_modules ./node_modules
COPY --from=deps /var/www/libs ../libs
COPY apps/discovery/src ./src
COPY apps/discovery/prisma ./prisma
COPY apps/discovery/nest-cli.json apps/discovery/tsconfig*.json ./
COPY apps/discovery/package.json apps/discovery/pnpm-lock.yaml ./

RUN apk add --no-cache curl bash \
 && npm install -g corepack \
 && corepack enable \
 && corepack prepare pnpm@latest --activate \
 && npx prisma generate \
 && pnpm build

FROM node:20.8.1-alpine3.18 AS runtime
ENV APP_DIR=/var/www/app
WORKDIR ${APP_DIR}

RUN addgroup -S app && adduser -S app -G app \
 && apk add --no-cache openssl curl bash \
 && npm install -g corepack \
 && corepack enable \
 && corepack prepare pnpm@latest --activate

COPY --from=deps ${APP_DIR}/node_modules ./node_modules

COPY --from=builder ${APP_DIR}/dist ./dist
COPY --from=builder ${APP_DIR}/prisma ./prisma
COPY --from=builder /var/www/libs ../libs
COPY apps/discovery/package.json apps/discovery/pnpm-lock.yaml ./

RUN npx prisma generate

COPY apps/discovery/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

RUN chown -R app:app ${APP_DIR}

USER app
EXPOSE 3001



ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]

