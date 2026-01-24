import { ApiProperty } from '@nestjs/swagger';

export type IdType = 'NIF' | 'NIE' | 'CIF' | 'UNKNOWN';

export class ValidationResponseDto {
  @ApiProperty({
    description: 'The original input value sent by the user',
    example: '12345678Z',
  })
  input: string;

  @ApiProperty({
    description: 'Normalized value (uppercase, no spaces/hyphens)',
    example: '12345678Z',
  })
  normalized: string;

  @ApiProperty({
    description: 'Country code (always ES for this API)',
    example: 'ES',
  })
  country: string;

  @ApiProperty({
    description: 'Detected ID type',
    enum: ['NIF', 'NIE', 'CIF', 'UNKNOWN'],
    example: 'NIF',
  })
  type: IdType;

  @ApiProperty({
    description: 'Whether the ID is valid',
    example: true,
  })
  valid: boolean;

  @ApiProperty({
    description: 'Reason for the validation result',
    example: 'OK',
    examples: ['OK', 'Invalid control letter', 'Invalid length', 'Unrecognized format'],
  })
  reason: string;
}

export class HealthResponseDto {
  @ApiProperty({
    description: 'Service status',
    example: 'ok',
  })
  status: string;

  @ApiProperty({
    description: 'Current server timestamp in ISO format',
    example: '2024-01-15T10:30:00.000Z',
  })
  timestamp: string;
}
