import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearStoredAuth,
  getPasswordCriteria,
  getStoredAuth,
  saveStoredAuth,
  validateLoginInput,
  validateRegisterInput,
  validateStrongPassword,
} from '../../utils/authUtils';

describe('Frontend Unit Tests — authUtils', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('memvalidasi input login dengan benar', () => {
    expect(
      validateLoginInput({ email: 'demo@tuntasin.app', password: 'secret' })
        .isValid
    ).toBe(true);

    const invalid = validateLoginInput({ email: 'salah', password: '' });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.email).toBeDefined();
    expect(invalid.errors.password).toBeDefined();
  });

  it('mengevaluasi kriteria password kuat (min 8, huruf besar, huruf kecil, angka, simbol)', () => {
    expect(getPasswordCriteria('Password123!')).toEqual({
      minLength: true,
      hasUppercase: true,
      hasLowercase: true,
      hasNumber: true,
      hasSpecial: true,
    });

    expect(validateStrongPassword('')).toMatch(/wajib/i);
    expect(validateStrongPassword('Ab1!')).toMatch(/8 karakter/i);
    expect(validateStrongPassword('password123!')).toMatch(/huruf besar/i);
    expect(validateStrongPassword('PASSWORD123!')).toMatch(/huruf kecil/i);
    expect(validateStrongPassword('Password!')).toMatch(/angka/i);
    expect(validateStrongPassword('Password123')).toMatch(/simbol/i);
    expect(validateStrongPassword('Password123!')).toBeNull();
  });

  it('memvalidasi input registrasi (@gmail.com, password kuat, konfirmasi cocok)', () => {
    expect(
      validateRegisterInput({
        name: 'Lionel Messi',
        email: 'messi@gmail.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      }).isValid
    ).toBe(true);

    const mismatch = validateRegisterInput({
      name: 'A',
      email: 'bukan@yahoo.com',
      password: '123',
      confirmPassword: '456',
    });
    expect(mismatch.isValid).toBe(false);
    expect(mismatch.errors.name).toBeDefined();
    expect(mismatch.errors.email).toMatch(/@gmail\.com/i);
    expect(mismatch.errors.password).toBeDefined();
    expect(mismatch.errors.confirmPassword).toBeDefined();

    const emptyAll = validateRegisterInput({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    });
    expect(emptyAll.isValid).toBe(false);
    expect(emptyAll.errors.name).toMatch(/wajib/i);
    expect(emptyAll.errors.email).toMatch(/wajib/i);
    expect(emptyAll.errors.password).toMatch(/wajib/i);

    const longName = validateRegisterInput({
      name: 'A'.repeat(101),
      email: 'messi@gmail.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });
    expect(longName.isValid).toBe(false);
    expect(longName.errors.name).toMatch(/100/);
  });

  it('menyimpan, membaca, dan menghapus sesi autentikasi di localStorage', () => {
    expect(getStoredAuth()).toBeNull();

    saveStoredAuth({
      token: 'jwt-token-123',
      user: { id: 1, name: 'Lionel Messi', email: 'messi@gmail.com' },
    });

    expect(getStoredAuth()).toEqual({
      token: 'jwt-token-123',
      user: { id: 1, name: 'Lionel Messi', email: 'messi@gmail.com' },
    });

    clearStoredAuth();
    expect(getStoredAuth()).toBeNull();
  });
});
