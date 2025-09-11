FROM node:20.8.1-alpine3.18 AS deps
ENV APP_DIR=/var/www/app
WORKDIR ${APP_DIR}

RUN apk add --no-cache openssl \
 && npm install -g corepack \
 && corepack enable \
 && corepack prepare pnpm@latest --activate

# Copy package files
COPY apps/discovery/package.json apps/discovery/pnpm-lock.yaml ./

# Create the correct directory structure for the backend-core library
# The package.json expects ../../libs/backend-core from the app directory
RUN mkdir -p ../libs
COPY libs/backend-core ../libs/backend-core

# Install dependencies
RUN pnpm install --frozen-lockfile

FROM node:20.8.1-alpine3.18 AS builder
ENV APP_DIR=/var/www/app
WORKDIR ${APP_DIR}

COPY --from=deps ${APP_DIR}/node_modules ./node_modules
COPY --from=deps ${APP_DIR}/../libs ./libs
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

# Copy production dependencies
COPY --from=deps ${APP_DIR}/node_modules ./node_modules

# Copy built application
COPY --from=builder ${APP_DIR}/dist ./dist
COPY --from=builder ${APP_DIR}/prisma ./prisma
COPY --from=builder ${APP_DIR}/libs ./libs
COPY apps/discovery/package.json apps/discovery/pnpm-lock.yaml ./

RUN chown -R app:app ${APP_DIR}

USER app
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/api/health || exit 1

CMD ["pnpm", "start:prod"]
