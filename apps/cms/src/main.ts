// src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './modules/app/app.module';
import * as compression from 'compression';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable compression
  app.use(compression());

  // Global validation with Zod support
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      validateCustomDecorators: true,
    }),
  );

  app.setGlobalPrefix('api');
  // app.enableVersioning({ type: VersioningType.URI });

  // Swagger config with Zod schema support
  const config = new DocumentBuilder()
    .setTitle('Podcast CMS API')
    .setDescription(
      'Admin-only APIs for content management (pods/seasons/episodes/media). ' +
        'All endpoints support internationalization via Accept-Language header (ar, en) or lang query parameter. ' +
        'This API uses Zod for robust schema validation and type safety.',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'bearer',
    )
    .addTag('Auth', 'Authentication and authorization endpoints')
    .addTag('Podcasts', 'Podcast and season management')
    .addTag('Episodes', 'Episode, people, and tag management')
    .addTag('Person', 'Person management for podcast participants')
    .addTag('Tags', 'Tag management for content categorization')
    .addServer('http://localhost:3000', 'Development server')
    .addServer('https://api.thmanya.com', 'Production server')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Add global parameters to all endpoints
  const paths = document.paths;
  Object.keys(paths).forEach((path) => {
    Object.keys(paths[path]).forEach((method) => {
      if (paths[path][method].parameters) {
        paths[path][method].parameters = paths[path][method].parameters || [];
      } else {
        paths[path][method].parameters = [];
      }

      // Add Accept-Language header parameter
      paths[path][method].parameters.push({
        name: 'Accept-Language',
        in: 'header',
        description: '',
        required: false,
      });
    });
  });

  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      displayRequestDuration: true,
    },
    customSiteTitle: 'CMS Docs',
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`CMS running on http://localhost:${port}`);
  console.log(`Swagger: http://localhost:${port}/docs`);
}
bootstrap();
