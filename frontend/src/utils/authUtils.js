const TOKEN_KEY = 'tuntasin_auth_token';
const USER_KEY = 'tuntasin_auth_user';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GMAIL_REGEX = /^[^\s@]+@gmail\.com$/i;

export const MIN_PASSWORD_LENGTH = 8;

export const getPasswordCriteria = (password = '') => ({
  minLength: password.length >= MIN_PASSWORD_LENGTH,
  hasUppercase: /[A-Z]/.test(password),
  hasLowercase: /[a-z]/.test(password),
  hasNumber: /[0-9]/.test(password),
  hasSpecial: /[^A-Za-z0-9\s]/.test(password),
});

export const validateStrongPassword = (password = '') => {
  if (!password) {
    return 'Password wajib diisi';
  }
  const criteria = getPasswordCriteria(password);
  if (!criteria.minLength) {
    return `Password minimal ${MIN_PASSWORD_LENGTH} karakter`;
  }
  if (!criteria.hasUppercase) {
    return 'Password wajib mengandung minimal 1 huruf besar';
  }
  if (!criteria.hasLowercase) {
    return 'Password wajib mengandung minimal 1 huruf kecil';
  }
  if (!criteria.hasNumber) {
    return 'Password wajib mengandung minimal 1 angka';
  }
  if (!criteria.hasSpecial) {
    return 'Password wajib mengandung minimal 1 tanda baca/simbol khusus';
  }
  return null;
};

export const validateLoginInput = (input = {}) => {
  const errors = {};
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const password = typeof input.password === 'string' ? input.password : '';

  if (!email) {
    errors.email = 'Email wajib diisi';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Format email tidak valid';
  }

  if (!password) {
    errors.password = 'Password wajib diisi';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateRegisterInput = (input = {}) => {
  const errors = {};
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  const confirmPassword =
    typeof input.confirmPassword === 'string' ? input.confirmPassword : '';

  if (!name) {
    errors.name = 'Nama lengkap wajib diisi';
  } else if (name.length < 2) {
    errors.name = 'Nama lengkap minimal 2 karakter';
  } else if (name.length > 100) {
    errors.name = 'Nama lengkap maksimal 100 karakter';
  }

  if (!email) {
    errors.email = 'Email wajib diisi';
  } else if (!GMAIL_REGEX.test(email)) {
    errors.email = 'Email harus menggunakan domain @gmail.com';
  }

  const passwordError = validateStrongPassword(password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = 'Konfirmasi password tidak cocok';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const getStoredAuth = () => {
  try {
    const token = window.localStorage.getItem(TOKEN_KEY);
    const rawUser = window.localStorage.getItem(USER_KEY);
    if (!token) return null;
    const user = rawUser ? JSON.parse(rawUser) : null;
    return { token, user };
  } catch {
    return null;
  }
};

export const saveStoredAuth = ({ token, user }) => {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    if (user) window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Abaikan error storage pada mode privat yang memblokir localStorage
  }
};

export const clearStoredAuth = () => {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  } catch {
    // Abaikan error storage
  }
};
