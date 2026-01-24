import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { APP_GUARD } from '@nestjs/core';
import { RapidApiKeyStrategy } from './strategies/rapidapi-key.strategy';
import { RapidApiAuthGuard } from './guards/rapidapi-auth.guard';

@Module({
  imports: [
    PassportModule.register({
      defaultStrategy: 'rapidapi-key',
      session: false,
    }),
  ],
  providers: [
    RapidApiKeyStrategy,
    {
      provide: APP_GUARD,
      useClass: RapidApiAuthGuard,
    },
  ],
})
export class AuthModule {}
