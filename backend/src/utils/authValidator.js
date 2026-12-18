export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 100;
export const MAX_EMAIL_LENGTH = 150;
export const MIN_PASSWORD_LENGTH = 6;
export const MAX_PASSWORD_LENGTH = 100;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (email) =>
  typeof email === 'string' ? email.trim().toLowerCase() : '';

export const isValidEmail = (email) => {
  const normalized = normalizeEmail(email);
  return (
    normalized.length > 0 &&
    normalized.length <= MAX_EMAIL_LENGTH &&
    EMAIL_REGEX.test(normalized)
  );
};

export const validateRegisterPayload = (payload = {}) => {
  const errors = [];

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      isValid: false,
      errors: ['Format data registrasi tidak valid'],
      sanitized: null,
    };
  }

  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  if (!name) {
    errors.push('Nama lengkap wajib diisi');
  } else if (name.length < MIN_NAME_LENGTH) {
    errors.push(`Nama lengkap minimal ${MIN_NAME_LENGTH} karakter`);
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.push(`Nama lengkap maksimal ${MAX_NAME_LENGTH} karakter`);
  }

  const email = normalizeEmail(payload.email);
  if (!email) {
    errors.push('Email wajib diisi');
  } else if (!isValidEmail(email)) {
    errors.push('Format email tidak valid');
  }

  const password = typeof payload.password === 'string' ? payload.password : '';
  if (!password) {
    errors.push('Password wajib diisi');
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`Password minimal ${MIN_PASSWORD_LENGTH} karakter`);
  } else if (password.length > MAX_PASSWORD_LENGTH) {
    errors.push(`Password maksimal ${MAX_PASSWORD_LENGTH} karakter`);
  }

  if (errors.length > 0) {
    return { isValid: false, errors, sanitized: null };
  }

  return {
    isValid: true,
    errors: [],
    sanitized: { name, email, password },
  };
};

export const validateLoginPayload = (payload = {}) => {
  const errors = [];

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      isValid: false,
      errors: ['Format data login tidak valid'],
      sanitized: null,
    };
  }

  const email = normalizeEmail(payload.email);
  if (!email) {
    errors.push('Email wajib diisi');
  } else if (!isValidEmail(email)) {
    errors.push('Format email tidak valid');
  }

  const password = typeof payload.password === 'string' ? payload.password : '';
  if (!password) {
    errors.push('Password wajib diisi');
  }

  if (errors.length > 0) {
    return { isValid: false, errors, sanitized: null };
  }

  return {
    isValid: true,
    errors: [],
    sanitized: { email, password },
  };
};
