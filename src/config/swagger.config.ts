import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication): void {
  const swaggerPath = process.env.SWAGGER_PATH ?? 'docs';

  const config = new DocumentBuilder()
    .setTitle('Spain NIF NIE CIF Validator API')
    .setDescription(
      'A simple and reliable API to validate Spanish fiscal identifiers: NIF, NIE, and CIF. ' +
        'The API normalizes input values (removes spaces, hyphens, converts to uppercase) and returns ' +
        'consistent JSON responses with validation results.',
    )
    .setVersion('1.0.0')
    .addTag('Validator', 'Endpoints for validating Spanish fiscal IDs')
    .addTag('Health', 'Service health checks')
    .addApiKey({ type: 'apiKey', name: 'x-rapidapi-key', in: 'header' }, 'rapidapi-key')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup(swaggerPath, app, document, {
    customSiteTitle: 'NIF/NIE/CIF Validator API Docs',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      docExpansion: 'none',
    },
    jsonDocumentUrl: 'openapi.json',
    yamlDocumentUrl: 'openapi.yaml',
  });
}
