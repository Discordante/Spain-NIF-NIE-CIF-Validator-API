import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DiskHealthIndicator,
  HealthCheckResult,
  HealthCheckService,
  MemoryHealthIndicator,
} from '@nestjs/terminus';

@Injectable()
export class HealthService {
  constructor(
    private readonly health: HealthCheckService,
    private readonly memory: MemoryHealthIndicator,
    private readonly disk: DiskHealthIndicator,
    private readonly configService: ConfigService,
  ) {}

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

  private getDiskPath(): string {
    return process.platform === 'win32' ? 'C:\\' : '/';
  }

  private mbToBytes(mb: number): number {
    return mb * 1024 * 1024;
  }

  private getEnvNumber(name: string, fallback: number): number {
    const raw = this.configService.get<string>(name);

    if (raw === undefined || raw === null || raw.trim() === '') {
      return fallback;
    }

    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  private getHeapLimitBytes(): number {
    const mb = this.getEnvNumber('HEALTH_HEAP_LIMIT_MB', 300);
    return this.mbToBytes(Math.max(1, mb));
  }

  private getRssLimitBytes(): number {
    const mb = this.getEnvNumber('HEALTH_RSS_LIMIT_MB', 600);
    return this.mbToBytes(Math.max(1, mb));
  }

  private getDiskThresholdPercent(): number {
    const raw = this.getEnvNumber('HEALTH_DISK_THRESHOLD_PERCENT', 0.9);
    return Math.min(1, Math.max(0.01, raw));
  }
}
