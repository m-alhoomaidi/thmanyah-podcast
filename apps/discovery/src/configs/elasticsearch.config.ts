import { registerAs } from '@nestjs/config';

export default registerAs('elasticsearch', () => ({
  url: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
  username: process.env.ELASTICSEARCH_USERNAME || 'elastic',
  password: process.env.ELASTICSEARCH_PASSWORD || 'changeme',
}));

