import { ValidatorService } from './validator.service';

describe('ValidatorService', () => {
  let service: ValidatorService;

  beforeEach(() => {
    service = new ValidatorService();
  });

  describe('NIF validation', () => {
    it('should validate a correct NIF', () => {
      const result = service.validate('12345678Z');
      expect(result).toEqual({
        input: '12345678Z',
        normalized: '12345678Z',
        country: 'ES',
        type: 'NIF',
        valid: true,
        reason: 'OK',
      });
    });

    it('should validate NIF with lowercase', () => {
      const result = service.validate('12345678z');
      expect(result.normalized).toBe('12345678Z');
      expect(result.valid).toBe(true);
    });

    it('should validate NIF with spaces and hyphens', () => {
      const result = service.validate('1234 5678-Z');
      expect(result.normalized).toBe('12345678Z');
      expect(result.valid).toBe(true);
    });

    it('should reject NIF with wrong control letter', () => {
      const result = service.validate('12345678A');
      expect(result.type).toBe('NIF');
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Invalid control letter');
    });

    it('should validate another correct NIF', () => {
      const result = service.validate('00000000T');
      expect(result.valid).toBe(true);
      expect(result.type).toBe('NIF');
    });

    it('should validate NIF 99999999R', () => {
      const result = service.validate('99999999R');
      expect(result.valid).toBe(true);
      expect(result.type).toBe('NIF');
    });
  });

  describe('NIE validation', () => {
    it('should validate a correct NIE starting with X', () => {
      const result = service.validate('X1234567L');
      expect(result).toEqual({
        input: 'X1234567L',
        normalized: 'X1234567L',
        country: 'ES',
        type: 'NIE',
        valid: true,
        reason: 'OK',
      });
    });

    it('should validate a correct NIE starting with Y', () => {
      const result = service.validate('Y1234567X');
      expect(result.type).toBe('NIE');
      expect(result.valid).toBe(true);
    });

    it('should validate a correct NIE starting with Z', () => {
      // Z0000000M: Z=2, 20000000 % 23 = 5, letter M
      const result = service.validate('Z0000000M');
      expect(result.type).toBe('NIE');
      expect(result.valid).toBe(true);
    });

    it('should reject NIE with wrong control letter', () => {
      const result = service.validate('X1234567A');
      expect(result.type).toBe('NIE');
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Invalid control letter');
    });

    it('should validate NIE with lowercase', () => {
      const result = service.validate('x1234567l');
      expect(result.normalized).toBe('X1234567L');
      expect(result.valid).toBe(true);
    });
  });

  describe('CIF validation', () => {
    it('should validate a correct CIF with digit control (type A)', () => {
      const result = service.validate('A58818501');
      expect(result.type).toBe('CIF');
      expect(result.valid).toBe(true);
    });

    it('should validate a correct CIF with letter control (type P)', () => {
      // P0812300B: P requires letter, control calculated = B
      const result = service.validate('P0812300B');
      expect(result.type).toBe('CIF');
      expect(result.valid).toBe(true);
    });

    it('should reject CIF with wrong control', () => {
      const result = service.validate('A58818500');
      expect(result.type).toBe('CIF');
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Invalid control character');
    });

    it('should validate CIF with lowercase', () => {
      const result = service.validate('a58818501');
      expect(result.normalized).toBe('A58818501');
      expect(result.valid).toBe(true);
    });

    it('should validate CIF B (company)', () => {
      // B65410789: B requires digit, control calculated = 9
      const result = service.validate('B65410789');
      expect(result.type).toBe('CIF');
      expect(result.valid).toBe(true);
    });
  });

  describe('Edge cases', () => {
    it('should return UNKNOWN for empty input', () => {
      const result = service.validate('');
      expect(result.type).toBe('UNKNOWN');
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Invalid length');
    });

    it('should return UNKNOWN for too short input', () => {
      const result = service.validate('1234');
      expect(result.type).toBe('UNKNOWN');
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Invalid length');
    });

    it('should return UNKNOWN for unrecognized format', () => {
      const result = service.validate('ABCDEFGHI');
      expect(result.type).toBe('UNKNOWN');
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Unrecognized format');
    });

    it('should handle input with dots', () => {
      const result = service.validate('12.345.678-Z');
      expect(result.normalized).toBe('12345678Z');
      expect(result.valid).toBe(true);
    });

    it('should always return country ES', () => {
      const result = service.validate('12345678Z');
      expect(result.country).toBe('ES');
    });
  });

  describe('Response format consistency', () => {
    it('should always return all required fields', () => {
      const result = service.validate('anything');
      expect(result).toHaveProperty('input');
      expect(result).toHaveProperty('normalized');
      expect(result).toHaveProperty('country');
      expect(result).toHaveProperty('type');
      expect(result).toHaveProperty('valid');
      expect(result).toHaveProperty('reason');
    });

    it('should preserve original input', () => {
      const original = '  12-345-678 z  ';
      const result = service.validate(original);
      expect(result.input).toBe(original);
      expect(result.normalized).toBe('12345678Z');
    });
  });
});
