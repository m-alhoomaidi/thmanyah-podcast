FROM node:20.8.1-alpine3.18 AS deps
ENV APP_DIR=/var/www/app
WORKDIR ${APP_DIR}

RUN apk add --no-cache openssl \
 && npm install -g corepack yarn \
 && corepack enable \
 && corepack prepare pnpm@latest --activate

# Copy package files
COPY apps/discovery/package.json apps/discovery/pnpm-lock.yaml ./

# Copy the backend-core library to the expected location relative to the app
# The package.json expects ../../libs/backend-core from the app directory
# Create the directory structure that matches the expected relative path
WORKDIR /var/www
RUN mkdir -p libs
COPY libs/backend-core ./libs/backend-core

# Build backend-core first since discovery depends on it (backend-core uses yarn)
WORKDIR /var/www/libs/backend-core
RUN yarn install --frozen-lockfile && yarn build

# Go back to app directory and install dependencies
WORKDIR ${APP_DIR}
# Temporarily modify package.json to use the correct path for Docker build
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

# Copy production dependencies
COPY --from=deps ${APP_DIR}/node_modules ./node_modules

# Copy built application
COPY --from=builder ${APP_DIR}/dist ./dist
COPY --from=builder ${APP_DIR}/prisma ./prisma
COPY --from=builder /var/www/libs ../libs
COPY apps/discovery/package.json apps/discovery/pnpm-lock.yaml ./

# Generate Prisma client in production
RUN npx prisma generate

RUN chown -R app:app ${APP_DIR}

USER app
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/api/health || exit 1

CMD ["pnpm", "start:prod"]
