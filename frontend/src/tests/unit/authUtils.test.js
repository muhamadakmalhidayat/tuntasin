import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearStoredAuth,
  getStoredAuth,
  saveStoredAuth,
  validateLoginInput,
  validateRegisterInput,
} from '../../utils/authUtils';

describe('Frontend Unit Tests — authUtils', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('memvalidasi input login dengan benar', () => {
    expect(
      validateLoginInput({ email: 'akmal@example.com', password: 'secret' })
        .isValid
    ).toBe(true);

    const invalid = validateLoginInput({ email: 'salah', password: '' });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.email).toBeDefined();
    expect(invalid.errors.password).toBeDefined();
  });

  it('memvalidasi input registrasi termasuk kecocokan konfirmasi password', () => {
    expect(
      validateRegisterInput({
        name: 'Muhamad Akmal',
        email: 'akmal@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      }).isValid
    ).toBe(true);

    const mismatch = validateRegisterInput({
      name: 'A',
      email: 'bukan-email',
      password: '123',
      confirmPassword: '456',
    });
    expect(mismatch.isValid).toBe(false);
    expect(mismatch.errors.name).toBeDefined();
    expect(mismatch.errors.email).toBeDefined();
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
      email: 'akmal@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(longName.isValid).toBe(false);
    expect(longName.errors.name).toMatch(/100/);
  });

  it('menyimpan, membaca, dan menghapus sesi autentikasi di localStorage', () => {
    expect(getStoredAuth()).toBeNull();

    saveStoredAuth({
      token: 'jwt-token-123',
      user: { id: 1, name: 'Akmal', email: 'akmal@example.com' },
    });

    expect(getStoredAuth()).toEqual({
      token: 'jwt-token-123',
      user: { id: 1, name: 'Akmal', email: 'akmal@example.com' },
    });

    clearStoredAuth();
    expect(getStoredAuth()).toBeNull();
  });
});
