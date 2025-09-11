FROM node:20.8.1-alpine3.18 AS deps
ENV APP_DIR=/var/www/app
WORKDIR ${APP_DIR}

RUN apk add --no-cache openssl \
 && npm install -g corepack yarn \
 && corepack enable \
 && corepack prepare pnpm@latest --activate

COPY apps/cms/package.json apps/cms/pnpm-lock.yaml ./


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
COPY apps/cms/src ./src
COPY apps/cms/prisma ./prisma
COPY apps/cms/scripts ./scripts
COPY apps/cms/nest-cli.json apps/cms/tsconfig*.json ./
COPY apps/cms/package.json apps/cms/pnpm-lock.yaml ./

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
 && apk add --no-cache openssl curl bash postgresql-client \
 && npm install -g corepack \
 && corepack enable \
 && corepack prepare pnpm@latest --activate

COPY --from=deps ${APP_DIR}/node_modules ./node_modules

COPY --from=builder ${APP_DIR}/dist ./dist
COPY --from=builder ${APP_DIR}/prisma ./prisma
COPY --from=builder ${APP_DIR}/scripts ./scripts
COPY --from=builder /var/www/libs ../libs
COPY apps/cms/package.json apps/cms/pnpm-lock.yaml ./

RUN npx prisma generate

COPY apps/cms/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

RUN chown -R app:app ${APP_DIR}

USER app
EXPOSE 3000


ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]