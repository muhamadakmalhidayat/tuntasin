import { describe, expect, it } from 'vitest';
import {
  isValidEmail,
  normalizeEmail,
  validateLoginPayload,
  validateRegisterPayload,
} from '../../utils/authValidator.js';

describe('Backend Unit Tests — Auth Validator', () => {
  it('menormalisasi email ke huruf kecil dan tanpa spasi', () => {
    expect(normalizeEmail('  Akmal@Example.COM  ')).toBe('akmal@example.com');
    expect(isValidEmail('akmal@example.com')).toBe(true);
    expect(isValidEmail('bukan-email')).toBe(false);
  });

  it('menerima payload registrasi yang valid', () => {
    const result = validateRegisterPayload({
      name: '  Muhamad Akmal  ',
      email: 'Akmal@Email.com',
      password: 'password123',
    });

    expect(result.isValid).toBe(true);
    expect(result.sanitized).toEqual({
      name: 'Muhamad Akmal',
      email: 'akmal@email.com',
      password: 'password123',
    });
  });

  it('menolak registrasi dengan nama pendek, email tidak valid, atau password < 6 karakter', () => {
    const result = validateRegisterPayload({
      name: 'A',
      email: 'salah',
      password: '123',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(3);
  });

  it('memvalidasi payload login dengan benar', () => {
    expect(
      validateLoginPayload({ email: 'akmal@email.com', password: 'secret' })
        .isValid
    ).toBe(true);

    const invalid = validateLoginPayload({ email: '', password: '' });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors).toHaveLength(2);
  });
});
