import { describe, expect, it } from 'vitest';
import {
  isValidEmail,
  isValidGmail,
  normalizeEmail,
  validateLoginPayload,
  validateRegisterPayload,
  validateStrongPassword,
} from '../../utils/authValidator.js';

describe('Backend Unit Tests — Auth Validator', () => {
  it('menormalisasi email ke huruf kecil dan memvalidasi domain @gmail.com', () => {
    expect(normalizeEmail('  Raka@Gmail.COM  ')).toBe('raka@gmail.com');
    expect(isValidEmail('demo@tuntasin.app')).toBe(true);
    expect(isValidGmail('raka@gmail.com')).toBe(true);
    expect(isValidGmail('raka@yahoo.com')).toBe(false);
  });

  it('menerima payload registrasi @gmail.com dan password kuat yang valid', () => {
    const result = validateRegisterPayload({
      name: '  Lionel Messi  ',
      email: 'Lionel@Gmail.com',
      password: 'Password123!',
    });

    expect(result.isValid).toBe(true);
    expect(result.sanitized).toEqual({
      name: 'Lionel Messi',
      email: 'lionel@gmail.com',
      password: 'Password123!',
    });
  });

  it('menolak password lemah yang tidak memenuhi syarat keamanan', () => {
    expect(validateStrongPassword('')).toMatch(/wajib/i);
    expect(validateStrongPassword('Ab1!')).toMatch(/8 karakter/i);
    expect(validateStrongPassword('password123!')).toMatch(/huruf besar/i);
    expect(validateStrongPassword('PASSWORD123!')).toMatch(/huruf kecil/i);
    expect(validateStrongPassword('Password!')).toMatch(/angka/i);
    expect(validateStrongPassword('Password123')).toMatch(/tanda baca/i);
    expect(validateStrongPassword('Password123!')).toBeNull();
  });

  it('menolak registrasi dengan nama pendek, bukan @gmail.com, atau password lemah', () => {
    const result = validateRegisterPayload({
      name: 'A',
      email: 'user@yahoo.com',
      password: '123',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(3);
  });

  it('memvalidasi payload login dengan benar', () => {
    expect(
      validateLoginPayload({ email: 'demo@tuntasin.app', password: 'secret' })
        .isValid
    ).toBe(true);

    const invalid = validateLoginPayload({ email: '', password: '' });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors).toHaveLength(2);
  });
});
