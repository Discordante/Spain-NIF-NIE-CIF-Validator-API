import { INestApplication, VersioningType } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

type SpainDocumentType = 'NIF' | 'NIE' | 'CIF' | 'UNKNOWN';

interface HealthCheckResponse {
  status: 'ok' | 'error';
  info: Record<string, unknown>;
  error: Record<string, unknown>;
  details: Record<string, unknown>;
}

interface ValidationResponse {
  input: string;
  normalized: string;
  country: 'ES';
  type: SpainDocumentType;
  valid: boolean;
  reason: string;
}

interface BadRequestResponse {
  statusCode: 400;
  error: 'Bad Request';
  message: unknown;
}

interface NotFoundResponse {
  statusCode: 404;
  message?: unknown;
  error?: unknown;
}

describe('Spain NIF NIE CIF Validator API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('GET /health', () => {
    it('should return health status', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect((res: { body: unknown }) => {
          const body = res.body as HealthCheckResponse;

          expect(body.status).toBe('ok');
          expect(body.details).toBeDefined();

          expect(body.details).toHaveProperty('memory_heap');
          expect(body.details).toHaveProperty('memory_rss');
          expect(body.details).toHaveProperty('disk');
        });
    });
  });

  describe('GET /v1/validate', () => {
    it('should validate a correct NIF', () => {
      return request(app.getHttpServer())
        .get('/v1/validate?value=12345678Z')
        .expect(200)
        .expect((res: { body: unknown }) => {
          const body = res.body as ValidationResponse;

          expect(body).toEqual({
            input: '12345678Z',
            normalized: '12345678Z',
            country: 'ES',
            type: 'NIF',
            valid: true,
            reason: 'OK',
          });
        });
    });

    it('should validate a correct NIE', () => {
      return request(app.getHttpServer())
        .get('/v1/validate?value=X1234567L')
        .expect(200)
        .expect((res: { body: unknown }) => {
          const body = res.body as ValidationResponse;

          expect(body.type).toBe('NIE');
          expect(body.valid).toBe(true);
        });
    });

    it('should validate a correct CIF', () => {
      return request(app.getHttpServer())
        .get('/v1/validate?value=A58818501')
        .expect(200)
        .expect((res: { body: unknown }) => {
          const body = res.body as ValidationResponse;

          expect(body.type).toBe('CIF');
          expect(body.valid).toBe(true);
        });
    });

    it('should reject invalid NIF', () => {
      return request(app.getHttpServer())
        .get('/v1/validate?value=12345678A')
        .expect(200)
        .expect((res: { body: unknown }) => {
          const body = res.body as ValidationResponse;

          expect(body.type).toBe('NIF');
          expect(body.valid).toBe(false);
          expect(body.reason).toBe('Invalid control letter');
        });
    });

    it('should handle normalized input', () => {
      return request(app.getHttpServer())
        .get('/v1/validate?value=12-345-678z')
        .expect(200)
        .expect((res: { body: unknown }) => {
          const body = res.body as ValidationResponse;

          expect(body.input).toBe('12-345-678z');
          expect(body.normalized).toBe('12345678Z');
          expect(body.valid).toBe(true);
        });
    });

    it('should return 400 for missing value parameter', () => {
      return request(app.getHttpServer())
        .get('/v1/validate')
        .expect(400)
        .expect((res: { body: unknown }) => {
          const body = res.body as BadRequestResponse;

          expect(body.statusCode).toBe(400);
          expect(body.error).toBe('Bad Request');
          expect(body.message).toBeDefined();
        });
    });

    it('should return UNKNOWN for unrecognized format', () => {
      return request(app.getHttpServer())
        .get('/v1/validate?value=INVALID')
        .expect(200)
        .expect((res: { body: unknown }) => {
          const body = res.body as ValidationResponse;

          expect(body.type).toBe('UNKNOWN');
          expect(body.valid).toBe(false);
        });
    });

    it('should always return country ES', () => {
      return request(app.getHttpServer())
        .get('/v1/validate?value=12345678Z')
        .expect(200)
        .expect((res: { body: unknown }) => {
          const body = res.body as ValidationResponse;

          expect(body.country).toBe('ES');
        });
    });
  });

  describe('Error handling', () => {
    it('should return 404 for non-existent routes', () => {
      return request(app.getHttpServer())
        .get('/v1/nonexistent')
        .expect(404)
        .expect((res: { body: unknown }) => {
          const body = res.body as NotFoundResponse;

          expect(body.statusCode).toBe(404);
        });
    });
  });
});
