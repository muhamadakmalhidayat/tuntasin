import {
  validateLoginPayload,
  validateRegisterPayload,
} from '../utils/authValidator.js';
import { verifyAuthToken } from '../services/auth.service.js';
import { AppError } from './errorHandler.js';

export const validateRegisterBody = (req, _res, next) => {
  const { isValid, errors, sanitized } = validateRegisterPayload(req.body);
  if (!isValid) {
    return next(new AppError(400, errors[0], errors));
  }
  req.validatedBody = sanitized;
  return next();
};

export const validateLoginBody = (req, _res, next) => {
  const { isValid, errors, sanitized } = validateLoginPayload(req.body);
  if (!isValid) {
    return next(new AppError(400, errors[0], errors));
  }
  req.validatedBody = sanitized;
  return next();
};

export const authenticate = (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next(
      new AppError(401, 'Akses ditolak. Silakan login terlebih dahulu.')
    );
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(
      new AppError(401, 'Token autentikasi tidak ditemukan. Silakan login.')
    );
  }

  try {
    const decoded = verifyAuthToken(token);
    const userId = Number(decoded.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      return next(
        new AppError(401, 'Sesi tidak valid. Silakan login kembali.')
      );
    }

    req.user = {
      id: userId,
      email: decoded.email,
      name: decoded.name,
    };
    return next();
  } catch {
    return next(
      new AppError(401, 'Sesi telah berakhir atau tidak valid. Silakan login kembali.')
    );
  }
};
