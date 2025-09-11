#!/bin/bash
set -e

echo "DB generating"
pnpm db:generate


echo "starting the prisma migrate"
pnpm prisma migrate deploy




echo "Starting application"
pnpm start:prod

exec "$@"
