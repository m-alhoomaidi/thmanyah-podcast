# Thmanya Podcast - Microservices Architecture

## 🚀 Services Overview

### **CMS Service** (Port 3000 → 3100)
- **Purpose**: Content Management System for podcast administrators
- **Features**: Manage podcasts, episodes, users, authentication
- **Technology**: NestJS + Prisma + PostgreSQL
- **API Docs**: `http://localhost:3100/docs`

### **Discovery Service** (Port 3001 → 3101) 
- **Purpose**: Public API for searching and discovering podcast content
- **Features**: Search episodes, browse podcasts, public consumption
- **Technology**: NestJS + Prisma + Redis Cache
- **API Docs**: `http://localhost:3101/docs`

### **Backend Core Library**
- **Purpose**: Shared library containing common utilities
- **Features**: Database clients, caching, logging, interceptors
- **Used by**: Both CMS and Discovery services

---

## 🏗️ Infrastructure Services

| Service | Port | Purpose |
|---------|------|---------|
| **PostgreSQL** | 5436 | Main database |
| **Redis** | 6380 | Caching & session storage |

---

## 🛠️ Requirements

- **Docker** & **Docker Compose**
- **Node.js** 20+ (for local development)
- **Git**

---

## ⚡ Quick Start

### 1. Clone & Setup
```bash
git clone <repository-url>
cd thmanya-podcast
```

### 2. Start All Services
```bash
# Start infrastructure (database, cache)
docker-compose up -d postgres redis

# Start applications
docker-compose up -d cms discovery

# Check status
docker-compose ps
```

### 3. Access Services
- **CMS**: http://localhost:3100/docs
- **Discovery**: http://localhost:3101/docs
- **PostgreSQL**: localhost:5436
- **Redis**: localhost:6380

---

## 🔧 Development Commands

```bash
# View logs
docker-compose logs -f cms
docker-compose logs -f discovery

# Restart a service
docker-compose restart cms

# Stop all services
docker-compose down

# Rebuild and restart
docker-compose up --build -d
```

## 🧪 Testing

### Run Unit Tests
```bash
# CMS Service
cd apps/cms && npm test

# Discovery Service
cd apps/discovery && npm test

# Specific test file
npm test -- --testPathPattern=app.service.spec.ts
```

### CI/CD Pipeline
- **Triggers**: Push/PR to `main` branch
- **Tests**: Unit tests for both services
- **Linting**: Code quality checks
- **Coverage**: Test coverage reports

---

## 📝 Environment Variables

### CMS Service
- `DATABASE_URL`: PostgreSQL connection string
- `PORT`: Application port (default: 3000)
- `NODE_ENV`: Environment (development/production)
- `JWT_SECRET`: Authentication secret key
- `JWT_EXPIRES_IN`: Token expiration time (default: 24h)
- `REDIS_HOST`: Redis server hostname
- `REDIS_PORT`: Redis server port (default: 6379)
- `REDIS_PASSWORD`: Redis password (optional)
- `REDIS_DB`: Redis database number (default: 0)
- `REDIS_KEY_PREFIX`: Cache key prefix (default: "cms:")
- `ELASTICSEARCH_URL`: Search engine URL (optional)

### Discovery Service  
- `DATABASE_URL`: PostgreSQL connection string
- `PORT`: Application port (default: 3001)
- `NODE_ENV`: Environment (development/production)
- `CMS_BASE_URL`: Internal CMS service URL
- `CMS_TIMEOUT`: CMS request timeout (default: 10000ms)
- `CMS_RETRIES`: CMS request retry attempts (default: 3)
- `CMS_RETRY_DELAY`: Delay between retries (default: 1000ms)
- `REDIS_HOST`: Redis server hostname
- `REDIS_PORT`: Redis server port (default: 6379)
- `REDIS_PASSWORD`: Redis password (optional)
- `REDIS_DB`: Redis database number (default: 1)
- `REDIS_KEY_PREFIX`: Cache key prefix (default: "discovery:")
- `CORS_ORIGINS`: Allowed CORS origins

---

## 🌐 Network Architecture

```
┌─────────────┐    ┌─────────────┐
│     CMS     │    │  Discovery  │
│ 3000→3100   │◄──►│ 3001→3101   │
└─────────────┘    └─────────────┘
       │                   │
       └─────────┬─────────┘
                 │
    ┌─────────────────────┐
    │   Shared Backend    │
    │    Core Library     │
    └─────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
┌───────▼──┐    ┌────────▼──┐
│PostgreSQL│    │   Redis   │
│ 5432→5436│    │ 6379→6380 │
└──────────┘    └───────────┘
```

---

## 🚦 Health Checks

Each service includes health endpoints:
- CMS: `GET /api/health`
- Discovery: `GET /api/health`

---

**Need help?** Check the logs: `docker-compose logs -f [service-name]`
