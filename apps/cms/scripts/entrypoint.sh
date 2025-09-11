#!/bin/bash
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[CMS]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[CMS]${NC} ✅ $1"
}

print_warning() {
    echo -e "${YELLOW}[CMS]${NC} ⚠️  $1"
}

print_error() {
    echo -e "${RED}[CMS]${NC} ❌ $1"
}

# Function to wait for database
wait_for_db() {
    print_status "Waiting for PostgreSQL database to be ready..."
    
    max_attempts=30
    attempt=0
    
    while [ $attempt -lt $max_attempts ]; do
        if npx prisma db push --accept-data-loss >/dev/null 2>&1; then
            print_success "Database is ready!"
            return 0
        fi
        
        attempt=$((attempt + 1))
        print_status "Attempt $attempt/$max_attempts - Database not ready yet, waiting..."
        sleep 2
    done
    
    print_error "Database connection timeout after $max_attempts attempts"
    exit 1
}

# Function to check if migration is needed
check_migration_status() {
    print_status "Checking migration status..."
    
    if npx prisma migrate status 2>/dev/null | grep -q "Database schema is up to date"; then
        print_success "Database schema is up to date"
        return 1  # No migration needed
    else
        print_warning "Database migrations are pending"
        return 0  # Migration needed
    fi
}

# Function to run database migrations
run_migrations() {
    print_status "Running database migrations..."
    
    if npx prisma migrate deploy; then
        print_success "Database migrations completed successfully"
    else
        print_error "Database migrations failed"
        exit 1
    fi
}

# Function to generate Prisma client
generate_prisma_client() {
    print_status "Generating Prisma client..."
    
    if npx prisma generate; then
        print_success "Prisma client generated successfully"
    else
        print_error "Failed to generate Prisma client"
        exit 1
    fi
}

# Function to run database seeding
run_seeding() {
    print_status "Running database seeding..."
    
    if [ -f "./scripts/seed.js" ]; then
        if node ./scripts/seed.js; then
            print_success "Database seeding completed successfully"
        else
            print_warning "Database seeding failed, but continuing..."
        fi
    else
        print_warning "No seed file found, skipping seeding"
    fi
}

# Function to validate environment variables
validate_environment() {
    print_status "Validating environment variables..."
    
    required_vars=(
        "DATABASE_URL"
        "JWT_SECRET"
        "JWT_EXPIRES_IN"
    )
    
    missing_vars=()
    
    for var in "${required_vars[@]}"; do
        if [ -z "${!var}" ]; then
            missing_vars+=("$var")
        fi
    done
    
    if [ ${#missing_vars[@]} -ne 0 ]; then
        print_error "Missing required environment variables:"
        for var in "${missing_vars[@]}"; do
            print_error "  - $var"
        done
        exit 1
    fi
    
    print_success "Environment validation passed"
}

# Function to perform health check
health_check() {
    print_status "Performing initial health check..."
    
    # Check if we can connect to database
    if npx prisma db push --accept-data-loss >/dev/null 2>&1; then
        print_success "Database connection is healthy"
    else
        print_error "Database connection failed"
        exit 1
    fi
}

# Main initialization function
initialize() {
    print_status "🚀 Starting CMS service initialization..."
    
    # Validate environment
    validate_environment
    
    # Wait for database
    wait_for_db
    
    # Generate Prisma client
    generate_prisma_client
    
    # Check and run migrations if needed
    if check_migration_status; then
        run_migrations
    fi
    
    # Run seeding
    run_seeding
    
    # Perform health check
    health_check
    
    print_success "🎉 CMS service initialization completed successfully!"
}

# Handle different commands
case "${1:-start}" in
    "init")
        initialize
        ;;
    "migrate")
        print_status "Running migrations only..."
        wait_for_db
        generate_prisma_client
        run_migrations
        print_success "Migrations completed"
        ;;
    "seed")
        print_status "Running seeding only..."
        wait_for_db
        run_seeding
        print_success "Seeding completed"
        ;;
    "start")
        initialize
        print_status "🎯 Starting CMS application..."
        exec pnpm start:prod
        ;;
    "dev")
        initialize
        print_status "🔧 Starting CMS application in development mode..."
        exec pnpm start:dev
        ;;
    *)
        print_status "🎯 Starting CMS application with custom command..."
        initialize
        exec "$@"
        ;;
esac
