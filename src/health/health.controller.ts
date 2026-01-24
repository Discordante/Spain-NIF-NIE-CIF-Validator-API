import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { HealthCheck, HealthCheckResult } from '@nestjs/terminus';
import { Public } from 'src/auth/decorators/public.decorator';
import { HealthService } from './health.service';

@ApiTags('Health')
@Controller({ path: 'health', version: VERSION_NEUTRAL })
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Healthcheck (single endpoint)' })
  @ApiOkResponse({
    description: 'Service is healthy',
    schema: {
      example: {
        status: 'ok',
        info: {
          memory_heap: { status: 'up' },
          memory_rss: { status: 'up' },
          disk: { status: 'up' },
        },
        error: {},
        details: {
          memory_heap: { status: 'up' },
          memory_rss: { status: 'up' },
          disk: { status: 'up' },
        },
      },
    },
  })
  @ApiServiceUnavailableResponse({
    description: 'Service is unhealthy',
    schema: {
      example: {
        status: 'error',
        info: {
          memory_heap: { status: 'up' },
        },
        error: {
          disk: {
            status: 'down',
            message: 'Used disk storage exceeded the set threshold',
          },
        },
        details: {
          memory_heap: { status: 'up' },
          disk: {
            status: 'down',
            message: 'Used disk storage exceeded the set threshold',
          },
        },
      },
    },
  })
  check(): Promise<HealthCheckResult> {
    return this.healthService.check();
  }
}
