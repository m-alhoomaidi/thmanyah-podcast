import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './modules/app/app.module';
import * as compression from 'compression';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable compression
  app.use(compression());

  // Enable CORS for frontend access
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3001'], // Add your frontend URLs
    methods: ['GET', 'HEAD', 'OPTIONS'],
    credentials: false,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Thmanya Discovery API')
    .setDescription('Public API for discovering and searching podcast episodes')
    .setVersion('1.0.0')
    .addTag('Search', 'Episode and podcast search endpoints')
    .addServer('http://localhost:3001', 'Development server')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: false,
      docExpansion: 'none',
      displayRequestDuration: true,
      tryItOutEnabled: true,
    },
    customSiteTitle: 'Discovery API Documentation',
  });

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`Discovery service running on http://localhost:${port}`);
  console.log(`API Documentation: http://localhost:${port}/docs`);
}
bootstrap();
