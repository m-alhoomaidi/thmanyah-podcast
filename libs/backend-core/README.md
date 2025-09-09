# @thmanya/backend-core

A shared backend core library for Thmanya Podcast applications, providing unified clients for Kafka, Redis, and Elasticsearch.

## Installation

```bash
npm install @thmanya/backend-core
# or
yarn add @thmanya/backend-core
```

## Features

- **Kafka Client**: Production-ready Kafka client with producer/consumer support
- **Redis Client**: Complete Redis client with support for all data types and operations
- **Elasticsearch Client**: Full-featured Elasticsearch client with search, indexing, and bulk operations
- **TypeScript Support**: Full type safety and IntelliSense support
- **NestJS Integration**: Designed to work seamlessly with NestJS applications
- **Error Handling**: Comprehensive error handling and logging
- **Connection Management**: Automatic connection management and cleanup

## Usage

### Kafka Client

```typescript
import { KafkaClient, KafkaConfig } from "@thmanya/backend-core";

const kafkaConfig: KafkaConfig = {
  clientId: "my-app",
  brokers: ["localhost:9092"],
};

const kafkaClient = new KafkaClient(kafkaConfig);

// Connect and send a message
await kafkaClient.connect();
await kafkaClient.sendMessage({
  topic: "user-events",
  key: "user-123",
  value: JSON.stringify({ action: "login", userId: "123" }),
});

// Create a consumer
await kafkaClient.createConsumer(
  {
    groupId: "my-consumer-group",
    topics: ["user-events"],
  },
  async (payload) => {
    console.log("Received message:", payload.message.value?.toString());
  }
);
```

### Redis Client

```typescript
import { RedisClient, RedisConfig } from "@thmanya/backend-core";

const redisConfig: RedisConfig = {
  host: "localhost",
  port: 6379,
};

const redisClient = new RedisClient(redisConfig);

// Connect and perform operations
await redisClient.connect();
await redisClient.set("user:123", JSON.stringify({ name: "John Doe" }), 3600);
const userData = await redisClient.get("user:123");

// Hash operations
await redisClient.hset("user:123:profile", "name", "John Doe");
await redisClient.hset("user:123:profile", "email", "john@example.com");
const profile = await redisClient.hgetall("user:123:profile");
```

### Elasticsearch Client

```typescript
import {
  ElasticsearchClient,
  ElasticsearchConfig,
} from "@thmanya/backend-core";

const esConfig: ElasticsearchConfig = {
  node: "http://localhost:9200",
  auth: {
    username: "elastic",
    password: "password",
  },
};

const esClient = new ElasticsearchClient(esConfig);

// Index a document
await esClient.indexDocument({
  index: "podcasts",
  id: "1",
  body: {
    title: "My Podcast Episode",
    description: "An interesting episode about technology",
    publishedAt: new Date(),
  },
});

// Search documents
const results = await esClient.searchByMatch("podcasts", "title", "technology");
console.log("Search results:", results.hits.hits);
```

## NestJS Integration

You can easily integrate these clients into your NestJS applications:

```typescript
// app.module.ts
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import {
  KafkaClient,
  RedisClient,
  ElasticsearchClient,
  KafkaConfig,
  RedisConfig,
  ElasticsearchConfig,
} from "@thmanya/backend-core";

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: KafkaClient,
      useFactory: (configService: ConfigService) => {
        const config: KafkaConfig = {
          clientId: configService.get("KAFKA_CLIENT_ID"),
          brokers: configService.get("KAFKA_BROKERS").split(","),
        };
        return new KafkaClient(config);
      },
      inject: [ConfigService],
    },
    {
      provide: RedisClient,
      useFactory: (configService: ConfigService) => {
        const config: RedisConfig = {
          host: configService.get("REDIS_HOST"),
          port: configService.get("REDIS_PORT"),
          password: configService.get("REDIS_PASSWORD"),
        };
        return new RedisClient(config);
      },
      inject: [ConfigService],
    },
    {
      provide: ElasticsearchClient,
      useFactory: (configService: ConfigService) => {
        const config: ElasticsearchConfig = {
          node: configService.get("ELASTICSEARCH_NODE"),
          auth: {
            username: configService.get("ELASTICSEARCH_USERNAME"),
            password: configService.get("ELASTICSEARCH_PASSWORD"),
          },
        };
        return new ElasticsearchClient(config);
      },
      inject: [ConfigService],
    },
  ],
  exports: [KafkaClient, RedisClient, ElasticsearchClient],
})
export class BackendCoreModule {}
```

## Configuration

Each client accepts a configuration object with the following properties:

### Kafka Configuration

```typescript
interface KafkaConfig {
  clientId: string;
  brokers: string[];
  ssl?: boolean;
  sasl?: {
    mechanism: "plain" | "scram-sha-256" | "scram-sha-512";
    username: string;
    password: string;
  };
  connectionTimeout?: number;
  requestTimeout?: number;
  retry?: {
    initialRetryTime?: number;
    retries?: number;
  };
}
```

### Redis Configuration

```typescript
interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
  keyPrefix?: string;
  retryDelayOnFailover?: number;
  maxRetriesPerRequest?: number;
  lazyConnect?: boolean;
  connectTimeout?: number;
  commandTimeout?: number;
}
```

### Elasticsearch Configuration

```typescript
interface ElasticsearchConfig {
  node: string | string[];
  auth?: {
    username: string;
    password: string;
  };
  tls?: {
    ca?: string;
    cert?: string;
    key?: string;
    rejectUnauthorized?: boolean;
  };
  requestTimeout?: number;
  pingTimeout?: number;
  sniffOnStart?: boolean;
  sniffInterval?: number;
  maxRetries?: number;
}
```

## Error Handling

All clients include comprehensive error handling and logging. Errors are properly typed and include context about the operation that failed.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT

