// Configuration utilities and helpers
export interface BackendCoreModuleOptions {
  kafka?: {
    clientId: string;
    brokers: string[];
    ssl?: boolean;
    sasl?: {
      mechanism: "plain" | "scram-sha-256" | "scram-sha-512";
      username: string;
      password: string;
    };
  };
  redis?: {
    host: string;
    port: number;
    password?: string;
    db?: number;
  };
  elasticsearch?: {
    node: string | string[];
    auth?: {
      username: string;
      password: string;
    };
  };
}

export const DEFAULT_KAFKA_CONFIG = {
  connectionTimeout: 10000,
  requestTimeout: 30000,
  retry: {
    initialRetryTime: 100,
    retries: 8,
  },
};

export const DEFAULT_REDIS_CONFIG = {
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  connectTimeout: 10000,
  commandTimeout: 5000,
};

export const DEFAULT_ELASTICSEARCH_CONFIG = {
  requestTimeout: 30000,
  pingTimeout: 3000,
  sniffOnStart: false,
  maxRetries: 3,
};

