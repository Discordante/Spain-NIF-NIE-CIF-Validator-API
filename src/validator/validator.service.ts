import { Injectable } from '@nestjs/common';
import { ValidationResponseDto, IdType } from './dto/validation-response.dto';

@Injectable()
export class ValidatorService {
  private readonly NIF_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';
  private readonly CIF_CONTROL_LETTERS = 'JABCDEFGHI';

  // CIF types that must end with a letter
  private readonly CIF_LETTER_CONTROL = ['K', 'P', 'Q', 'S', 'N', 'W', 'R'];
  // CIF types that must end with a digit
  private readonly CIF_DIGIT_CONTROL = ['A', 'B', 'E', 'H'];
  // CIF types that can end with either
  private readonly CIF_EITHER_CONTROL = ['C', 'D', 'F', 'G', 'J', 'L', 'M', 'U', 'V'];

  validate(input: string): ValidationResponseDto {
    const normalized = this.normalize(input);

    // Empty or too short
    if (!normalized || normalized.length < 8 || normalized.length > 9) {
      return this.buildResponse(input, normalized, 'UNKNOWN', false, 'Invalid length');
    }

    // Try to detect type and validate
    const type = this.detectType(normalized);

    switch (type) {
      case 'NIF':
        return this.validateNif(input, normalized);
      case 'NIE':
        return this.validateNie(input, normalized);
      case 'CIF':
        return this.validateCif(input, normalized);
      default:
        return this.buildResponse(input, normalized, 'UNKNOWN', false, 'Unrecognized format');
    }
  }

  private normalize(input: string): string {
    if (!input) return '';
    // Remove spaces, hyphens, dots and convert to uppercase
    return input.replace(/[\s.-]/g, '').toUpperCase();
  }

  private detectType(normalized: string): IdType {
    if (!normalized) return 'UNKNOWN';

    const firstChar = normalized[0];

    // NIE: starts with X, Y, or Z
    if (['X', 'Y', 'Z'].includes(firstChar) && normalized.length === 9) {
      const rest = normalized.slice(1, 8);
      if (/^\d{7}$/.test(rest)) {
        return 'NIE';
      }
    }

    // NIF: 8 digits + 1 letter
    if (/^\d{8}[A-Z]$/.test(normalized)) {
      return 'NIF';
    }

    // CIF: letter + 7 digits + control (letter or digit)
    if (/^[A-W]\d{7}[A-Z0-9]$/.test(normalized)) {
      return 'CIF';
    }

    return 'UNKNOWN';
  }

  private validateNif(input: string, normalized: string): ValidationResponseDto {
    const number = parseInt(normalized.slice(0, 8), 10);
    const letter = normalized[8];
    const expectedLetter = this.NIF_LETTERS[number % 23];

    if (letter === expectedLetter) {
      return this.buildResponse(input, normalized, 'NIF', true, 'OK');
    }
    return this.buildResponse(input, normalized, 'NIF', false, 'Invalid control letter');
  }

  private validateNie(input: string, normalized: string): ValidationResponseDto {
    // Replace first letter: X=0, Y=1, Z=2
    const firstChar = normalized[0];
    let numericPrefix: string;
    switch (firstChar) {
      case 'X':
        numericPrefix = '0';
        break;
      case 'Y':
        numericPrefix = '1';
        break;
      case 'Z':
        numericPrefix = '2';
        break;
      default:
        return this.buildResponse(input, normalized, 'NIE', false, 'Invalid NIE prefix');
    }

    const number = parseInt(numericPrefix + normalized.slice(1, 8), 10);
    const letter = normalized[8];
    const expectedLetter = this.NIF_LETTERS[number % 23];

    if (letter === expectedLetter) {
      return this.buildResponse(input, normalized, 'NIE', true, 'OK');
    }
    return this.buildResponse(input, normalized, 'NIE', false, 'Invalid control letter');
  }

  private validateCif(input: string, normalized: string): ValidationResponseDto {
    const orgType = normalized[0];
    const digits = normalized.slice(1, 8);
    const control = normalized[8];

    // Calculate control digit/letter using CIF algorithm
    let sumEven = 0;
    let sumOdd = 0;

    for (let i = 0; i < 7; i++) {
      const digit = parseInt(digits[i], 10);
      if (i % 2 === 0) {
        // Odd positions (1, 3, 5, 7) - remember 0-indexed
        const doubled = digit * 2;
        sumOdd += Math.floor(doubled / 10) + (doubled % 10);
      } else {
        // Even positions (2, 4, 6)
        sumEven += digit;
      }
    }

    const total = sumEven + sumOdd;
    const controlDigit = (10 - (total % 10)) % 10;
    const controlLetter = this.CIF_CONTROL_LETTERS[controlDigit];

    // Check control based on organization type
    let isValid = false;

    if (this.CIF_LETTER_CONTROL.includes(orgType)) {
      // Must be a letter
      isValid = control === controlLetter;
    } else if (this.CIF_DIGIT_CONTROL.includes(orgType)) {
      // Must be a digit
      isValid = control === controlDigit.toString();
    } else if (this.CIF_EITHER_CONTROL.includes(orgType)) {
      // Can be either
      isValid = control === controlDigit.toString() || control === controlLetter;
    } else {
      return this.buildResponse(input, normalized, 'CIF', false, 'Invalid organization type');
    }

    if (isValid) {
      return this.buildResponse(input, normalized, 'CIF', true, 'OK');
    }
    return this.buildResponse(input, normalized, 'CIF', false, 'Invalid control character');
  }

  private buildResponse(
    input: string,
    normalized: string,
    type: IdType,
    valid: boolean,
    reason: string,
  ): ValidationResponseDto {
    return {
      input,
      normalized,
      country: 'ES',
      type,
      valid,
      reason,
    };
  }
}
