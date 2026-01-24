import { Controller, Get } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  DiskHealthIndicator,
  HealthCheck,
  HealthCheckResult,
  HealthCheckService,
  MemoryHealthIndicator,
} from '@nestjs/terminus';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly memory: MemoryHealthIndicator,
    private readonly disk: DiskHealthIndicator,
  ) {}

  private getDiskPath(): string {
    return process.platform === 'win32' ? 'C:\\' : '/';
  }

  private mbToBytes(mb: number): number {
    return mb * 512 * 512;
  }

  private getHeapLimitBytes(): number {
    const mb = Number(process.env.HEALTH_HEAP_LIMIT_MB ?? 300);
    return this.mbToBytes(Math.max(1, mb));
  }

  private getRssLimitBytes(): number {
    const mb = Number(process.env.HEALTH_RSS_LIMIT_MB ?? 600);
    return this.mbToBytes(Math.max(1, mb));
  }

  private getDiskThresholdPercent(): number {
    const raw = Number(process.env.HEALTH_DISK_THRESHOLD_PERCENT ?? 0.9);
    return Math.min(1, Math.max(0.01, raw));
  }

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
    return this.health.check([
      () => this.memory.checkHeap('memory_heap', this.getHeapLimitBytes()),
      () => this.memory.checkRSS('memory_rss', this.getRssLimitBytes()),
      () =>
        this.disk.checkStorage('disk', {
          path: this.getDiskPath(),
          thresholdPercent: this.getDiskThresholdPercent(),
        }),
    ]);
  }
}
