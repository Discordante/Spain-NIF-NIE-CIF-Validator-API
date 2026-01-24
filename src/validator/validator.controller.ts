import { Controller, Get, Query, BadRequestException, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ValidatorService } from './validator.service';
import { ValidationResponseDto, HealthResponseDto } from './dto/validation-response.dto';
import { ErrorResponseDto } from '../common/dto/error-response.dto';

@ApiTags('Validator')
@Controller({ version: '1' })
export class ValidatorController {
  constructor(private readonly validatorService: ValidatorService) {}

  @Get('health')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Health check endpoint',
    description: 'Returns the service status. Use this for monitoring and uptime checks.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Service is running',
    type: HealthResponseDto,
  })
  health(): HealthResponseDto {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('validate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Validate a Spanish fiscal ID',
    description:
      'Validates NIF (Número de Identificación Fiscal), NIE (Número de Identidad de Extranjero), or CIF (Código de Identificación Fiscal). ' +
      'The input is automatically normalized (spaces, hyphens removed, converted to uppercase). ' +
      'Always returns HTTP 200 with validation result in the response body.',
  })
  @ApiQuery({
    name: 'value',
    required: true,
    description: 'The fiscal ID to validate (NIF, NIE, or CIF)',
    example: '12345678Z',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Validation result',
    type: ValidationResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Missing value parameter',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Access denied (not through RapidAPI)',
    type: ErrorResponseDto,
  })
  validate(@Query('value') value: string): ValidationResponseDto {
    if (!value) {
      throw new BadRequestException('Missing required parameter: value');
    }
    return this.validatorService.validate(value);
  }
}
