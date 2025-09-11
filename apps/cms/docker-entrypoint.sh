#!/bin/bash
set -e

echo "🚀 Starting CMS initialization..."

echo "⏳ Waiting for PostgreSQL..."
max_attempts=30
attempt=0

while [ $attempt -lt $max_attempts ]; do
  if pg_isready -h postgres -p 5432 -U thmanya_user >/dev/null 2>&1; then
    echo "✅ PostgreSQL is ready!"
    break
  fi
  
  attempt=$((attempt + 1))
  echo "Attempt $attempt/$max_attempts - PostgreSQL is unavailable - sleeping"
  sleep 2
done

if [ $attempt -eq $max_attempts ]; then
  echo "❌ PostgreSQL connection timeout"
  exit 1
fi

echo "🔧 Generating Prisma client..."
pnpm db:generate

echo "📦 Running database migrations..."
pnpm prisma migrate deploy

# Seed database
echo "🌱 Seeding database..."
if pnpm db:seed; then
  echo "✅ Database seeding completed successfully"
else
  echo "⚠️ Database seeding failed, but continuing..."
fi

echo "✅ CMS initialization completed!"

echo "🎯 Starting CMS application..."
exec pnpm start:prod