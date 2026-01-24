import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // API Versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Enable CORS for RapidAPI
  app.enableCors();

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Spain NIF NIE CIF Validator API')
    .setDescription(
      'A simple and reliable API to validate Spanish fiscal identifiers: NIF, NIE, and CIF. ' +
        'The API normalizes input values (removes spaces, hyphens, converts to uppercase) and returns ' +
        'consistent JSON responses with validation results.',
    )
    .setVersion('1.0.0')
    .addTag('Validator', 'Endpoints for validating Spanish fiscal IDs')
    .setContact('Support', '', '')
    .setLicense('Private', '')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  // Graceful shutdown
  app.enableShutdownHooks();

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  logger.log(`Application is running on: http://localhost:${port}`);
  logger.log(`Swagger documentation: http://localhost:${port}/docs`);
  logger.log(
    `API endpoints: http://localhost:${port}/v1/health, http://localhost:${port}/v1/validate`,
  );
}

void bootstrap();
