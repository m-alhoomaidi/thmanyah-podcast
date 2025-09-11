export interface KafkaConfig {
  clientId: string;
  brokers: string[];
  ssl?: boolean;
  sasl?:
    | {
        mechanism: "plain";
        username: string;
        password: string;
      }
    | {
        mechanism: "scram-sha-256";
        username: string;
        password: string;
      }
    | {
        mechanism: "scram-sha-512";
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

export interface RedisConfig {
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

export interface ElasticsearchConfig {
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

export interface KafkaProducerMessage {
  topic: string;
  key?: string;
  value: string | Buffer;
  partition?: number;
  headers?: Record<string, string | Buffer>;
  timestamp?: string;
}

export interface KafkaConsumerConfig {
  groupId: string;
  topics: string[];
  fromBeginning?: boolean;
  autoCommit?: boolean;
  autoCommitInterval?: number;
}

export interface ElasticsearchIndexConfig {
  index: string;
  body?: any;
  refresh?: boolean | "wait_for";
  timeout?: string;
}

export interface ElasticsearchSearchConfig {
  index: string;
  body?: any;
  size?: number;
  from?: number;
  sort?: string | string[];
  timeout?: string;
}

export interface CmsConfig {
  baseUrl: string;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  headers?: Record<string, string>;
}
