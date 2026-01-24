# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-24

### Added

- Initial release of the Spain NIF NIE CIF Validator API
- `GET /v1/health` endpoint for health checks and monitoring
- `GET /v1/validate` endpoint for validating Spanish fiscal identifiers
- Support for NIF (Número de Identificación Fiscal) validation
- Support for NIE (Número de Identidad de Extranjero) validation
- Support for CIF (Código de Identificación Fiscal) validation
- Input normalization (spaces, hyphens, dots, lowercase)
- Consistent JSON response format
- Swagger/OpenAPI documentation at `/docs`
- RapidAPI proxy secret validation for production security
- Unit tests (23 tests)
- E2E tests (10 tests)
- GitHub Actions CI pipeline
- Render.yaml for automatic deployment
- Husky pre-commit hooks with lint-staged
- ESLint and Prettier configuration

### Security

- RapidAPI guard to ensure requests come through RapidAPI gateway in production
- Input validation and sanitization
