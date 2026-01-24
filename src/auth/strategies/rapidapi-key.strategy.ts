import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { HeaderAPIKeyStrategy } from 'passport-headerapikey';

type RapidApiUser = { apiKey: string };

type VerifiedCallback = (err: unknown, user?: RapidApiUser | false, info?: unknown) => void;

type HeaderApiKeyStrategyConstructor = new (...args: unknown[]) => unknown;

@Injectable()
export class RapidApiKeyStrategy extends PassportStrategy(
  HeaderAPIKeyStrategy as unknown as HeaderApiKeyStrategyConstructor,
  'rapidapi-key',
) {
  private allowedKeys: Set<string> = new Set();

  constructor(private readonly configService: ConfigService) {
    super(
      { header: 'x-rapidapi-key', prefix: '' },
      false,
      (apiKey: string, done: VerifiedCallback) => {
        try {
          const user = this.validate(apiKey);
          done(null, user);
        } catch (err: unknown) {
          done(err, false);
        }
      },
    );

    this.allowedKeys = this.loadAllowedKeys();
  }

  private loadAllowedKeys(): Set<string> {
    const raw =
      this.configService.get<string>('RAPIDAPI_KEYS') ??
      this.configService.get<string>('RAPIDAPI_KEY') ??
      '';

    const keys = raw
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    return new Set(keys);
  }

  validate(apiKeyRaw: string): RapidApiUser {
    const apiKey = typeof apiKeyRaw === 'string' ? apiKeyRaw.trim() : '';

    if (!apiKey) {
      throw new UnauthorizedException('Missing x-rapidapi-key header');
    }

    // If you don't set RAPIDAPI_KEYS / RAPIDAPI_KEY, any non-empty key is accepted
    if (this.allowedKeys.size > 0 && !this.allowedKeys.has(apiKey)) {
      throw new UnauthorizedException('Invalid x-rapidapi-key');
    }

    return { apiKey };
  }
}
