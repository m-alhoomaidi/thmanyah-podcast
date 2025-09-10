import { registerAs } from '@nestjs/config';

export default registerAs('cms', () => ({
  baseUrl: process.env.CMS_BASE_URL || 'http://localhost:3000',
  timeout: parseInt(process.env.CMS_TIMEOUT || '10000'),
  retries: parseInt(process.env.CMS_RETRIES || '3'),
  retryDelay: parseInt(process.env.CMS_RETRY_DELAY || '1000'),
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'Discovery-Service/1.0',
  },
}));
