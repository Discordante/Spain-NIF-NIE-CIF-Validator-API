# Spain NIF NIE CIF Validator API

[![CI](https://github.com/YOUR_USERNAME/spain-nif-nie-cif-validator-api/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/spain-nif-nie-cif-validator-api/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.x-red)](https://nestjs.com/)
[![License](https://img.shields.io/badge/license-Private-blue)]()

A simple, reliable, and fast API to validate Spanish fiscal identifiers: **NIF**, **NIE**, and **CIF**.

## Features

- **Fast**: Responses in milliseconds (no external dependencies)
- **Deterministic**: Same input always produces the same output
- **Normalizes input**: Handles spaces, hyphens, dots, and lowercase automatically
- **Consistent JSON responses**: Always returns the same schema
- **API Versioning**: Versioned endpoints (`/v1/...`)
- **Swagger documentation**: Interactive API docs at `/docs`
- **RapidAPI ready**: Built-in security to ensure requests come from RapidAPI gateway
- **CI/CD**: GitHub Actions for lint, test, and build

## ID Types Supported

| Type    | Description                       | Format                                        | Example     |
| ------- | --------------------------------- | --------------------------------------------- | ----------- |
| **NIF** | Numero de Identificacion Fiscal   | 8 digits + 1 control letter                   | `12345678Z` |
| **NIE** | Numero de Identidad de Extranjero | X/Y/Z + 7 digits + 1 control letter           | `X1234567L` |
| **CIF** | Codigo de Identificacion Fiscal   | Letter + 7 digits + control (letter or digit) | `A58818501` |

## Endpoints

### GET /v1/health

Health check endpoint for monitoring.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### GET /v1/validate

Validates a Spanish fiscal identifier.

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `value` | string | Yes | The fiscal ID to validate |

**Success Response (200):**

```json
{
  "input": "12345678Z",
  "normalized": "12345678Z",
  "country": "ES",
  "type": "NIF",
  "valid": true,
  "reason": "OK"
}
```

**Error Response (400):**

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Missing required parameter: value",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/v1/validate"
}
```

**Response fields:**
| Field | Type | Description |
|-------|------|-------------|
| `input` | string | Original value sent by the user |
| `normalized` | string | Normalized value (uppercase, no spaces/hyphens) |
| `country` | string | Always `"ES"` |
| `type` | string | `"NIF"`, `"NIE"`, `"CIF"`, or `"UNKNOWN"` |
| `valid` | boolean | Whether the ID is valid |
| `reason` | string | Human-readable validation result |

## Usage Examples

### Valid NIF

```bash
curl "http://localhost:3000/v1/validate?value=12345678Z"
```

```json
{
  "input": "12345678Z",
  "normalized": "12345678Z",
  "country": "ES",
  "type": "NIF",
  "valid": true,
  "reason": "OK"
}
```

### Valid NIE with normalization

```bash
curl "http://localhost:3000/v1/validate?value=x-1234567-l"
```

```json
{
  "input": "x-1234567-l",
  "normalized": "X1234567L",
  "country": "ES",
  "type": "NIE",
  "valid": true,
  "reason": "OK"
}
```

### Valid CIF

```bash
curl "http://localhost:3000/v1/validate?value=A58818501"
```

```json
{
  "input": "A58818501",
  "normalized": "A58818501",
  "country": "ES",
  "type": "CIF",
  "valid": true,
  "reason": "OK"
}
```

### Invalid NIF (wrong control letter)

```bash
curl "http://localhost:3000/v1/validate?value=12345678A"
```

```json
{
  "input": "12345678A",
  "normalized": "12345678A",
  "country": "ES",
  "type": "NIF",
  "valid": false,
  "reason": "Invalid control letter"
}
```

## Project Structure

```
src/
├── app.module.ts                    # Main module
├── main.ts                          # Entry point with Swagger config
├── common/
│   └── dto/
│       └── error-response.dto.ts    # Error response DTO
├── filters/
│   └── http-exception.filter.ts     # Global exception handler
├── guards/
│   └── rapidapi.guard.ts            # RapidAPI security guard
└── validator/
    ├── validator.module.ts          # Validator module
    ├── validator.controller.ts      # Endpoints
    ├── validator.service.ts         # Validation logic
    ├── validator.service.spec.ts    # Unit tests
    └── dto/
        └── validation-response.dto.ts
```

## Development

### Prerequisites

- Node.js 24+
- npm

### Installation

```bash
npm install
```

### Running locally

```bash
# Development mode (with hot reload)
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000`

- Swagger documentation: `http://localhost:3000/docs`
- Health check: `http://localhost:3000/v1/health`
- Validate: `http://localhost:3000/v1/validate?value=12345678Z`

### Available Scripts

```bash
npm run start:dev     # Development with hot reload
npm run build         # Build for production
npm run start:prod    # Run production build
npm test              # Unit tests
npm run test:e2e      # E2E tests
npm run test:all      # All tests
npm run test:cov      # Test coverage
npm run lint          # Lint and fix
npm run lint:check    # Lint check only
npm run format        # Format code
npm run format:check  # Format check only
npm run typecheck     # TypeScript check
```

## Deployment

### Environment Variables

| Variable                | Description                        | Default                      |
| ----------------------- | ---------------------------------- | ---------------------------- |
| `PORT`                  | Server port                        | `3000`                       |
| `RAPIDAPI_PROXY_SECRET` | RapidAPI proxy secret for security | (none - allows all requests) |

### RapidAPI Security

When deployed, set the `RAPIDAPI_PROXY_SECRET` environment variable to match the proxy secret configured in your RapidAPI listing. This ensures only requests from RapidAPI gateway are accepted.

Without this variable set, all requests are allowed (useful for development).

### Render Deployment

This project includes a `render.yaml` for automatic deployment on Render:

1. Push to GitHub
2. Connect your repo to Render
3. Render will auto-deploy on every push to `main`
4. Set `RAPIDAPI_PROXY_SECRET` in Render environment variables

### Docker deployment

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY dist ./dist
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/main"]
```

Build and run:

```bash
npm run build
docker build -t spain-validator-api .
docker run -p 3000:3000 -e RAPIDAPI_PROXY_SECRET=your-secret spain-validator-api
```

## RapidAPI Listing

When listing on RapidAPI:

1. Set your backend URL (e.g., `https://your-api.example.com`)
2. Configure the proxy secret in RapidAPI settings
3. Set the same secret as `RAPIDAPI_PROXY_SECRET` in your deployment

RapidAPI will handle:

- API key authentication
- Rate limiting per plan
- Billing and subscriptions

## Validation Reasons

| Reason                      | Description                               |
| --------------------------- | ----------------------------------------- |
| `OK`                        | The ID is valid                           |
| `Invalid length`            | Input too short or too long               |
| `Unrecognized format`       | Input doesn't match NIF/NIE/CIF patterns  |
| `Invalid control letter`    | Control character doesn't match (NIF/NIE) |
| `Invalid control character` | Control character doesn't match (CIF)     |
| `Invalid NIE prefix`        | NIE doesn't start with X, Y, or Z         |
| `Invalid organization type` | CIF has invalid first letter              |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm run test:all`
5. Run lint: `npm run lint`
6. Submit a pull request

## License

UNLICENSED - Private use only
