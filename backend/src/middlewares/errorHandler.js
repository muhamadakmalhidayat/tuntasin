import { env } from '../config/env.js';

export class AppError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
  }
}

export const notFoundHandler = (_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan',
  });
};

export const errorHandler = (err, _req, res, _next) => {
  // Error parsing JSON body yang rusak
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Format JSON pada request body tidak valid',
    });
  }

  // Error operasional yang sudah ditangani (400, 404, dll)
  if (err instanceof AppError) {
    const payload = {
      success: false,
      message: err.message,
    };
    if (err.errors && err.errors.length > 0) {
      payload.errors = err.errors;
    }
    return res.status(err.statusCode).json(payload);
  }

  // Error validasi & unique constraint Sequelize
  if (err?.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      message: 'Data sudah terdaftar',
    });
  }

  if (
    err?.name === 'SequelizeValidationError' ||
    err?.name === 'SequelizeDatabaseError'
  ) {
    if (err.name === 'SequelizeValidationError') {
      const messages = err.errors?.map((item) => item.message) || [
        'Input tidak valid',
      ];
      return res.status(400).json({
        success: false,
        message: messages[0],
        errors: messages,
      });
    }
  }

  // Log internal hanya di non-test agar output test tetap bersih
  if (env.nodeEnv !== 'test') {
    console.error('[Server Error]', err);
  }

  // Jangan bocorkan detail internal server atau credential (PRD 7.3 & NFR-08)
  return res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan pada server. Silakan coba lagi beberapa saat.',
  });
};
