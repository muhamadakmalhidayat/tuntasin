const TOKEN_KEY = 'tuntasin_auth_token';
const USER_KEY = 'tuntasin_auth_user';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Format email tidak valid';
  }

  if (!password) {
    errors.password = 'Password wajib diisi';
  } else if (password.length < 6) {
    errors.password = 'Password minimal 6 karakter';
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
