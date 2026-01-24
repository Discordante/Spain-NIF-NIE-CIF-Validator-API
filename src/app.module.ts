import { Module } from '@nestjs/common';
import { APP_GUARD, APP_FILTER } from '@nestjs/core';
import { ValidatorModule } from './validator/validator.module';
import { RapidApiGuard } from './guards/rapidapi.guard';
import { HttpExceptionFilter } from './filters/http-exception.filter';

@Module({
  imports: [ValidatorModule],
  providers: [
    {
      provide: APP_GUARD,
      useClass: RapidApiGuard,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
