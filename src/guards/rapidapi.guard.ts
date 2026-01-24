import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class RapidApiGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    // In development, allow all requests if RAPIDAPI_PROXY_SECRET is not set
    const expectedSecret = process.env.RAPIDAPI_PROXY_SECRET;

    if (!expectedSecret) {
      // Development mode - no validation
      return true;
    }

    // Production mode - validate RapidAPI proxy secret
    const proxySecret = request.headers['x-rapidapi-proxy-secret'];

    if (proxySecret !== expectedSecret) {
      throw new ForbiddenException('Access denied. This API is only accessible through RapidAPI.');
    }

    return true;
  }
}
