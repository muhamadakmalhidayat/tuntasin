import {
  parsePositiveIntegerId,
  validateBulkStatusPayload,
  validateFilterQuery,
  validateStatusPayload,
  validateTaskPayload,
} from '../utils/taskValidator.js';
import { AppError } from './errorHandler.js';

export const validateTaskIdParam = (req, _res, next) => {
  const parsedId = parsePositiveIntegerId(req.params.id);
  if (!parsedId) {
    return next(new AppError(400, 'ID tugas tidak valid'));
  }
  req.taskId = parsedId;
  return next();
};

export const validateCreateTaskBody = (req, _res, next) => {
  const { isValid, errors, sanitized } = validateTaskPayload(req.body, {
    isUpdate: false,
  });

  if (!isValid) {
    return next(new AppError(400, errors[0], errors));
  }

  req.validatedBody = sanitized;
  return next();
};

export const validateUpdateTaskBody = (req, _res, next) => {
  const { isValid, errors, sanitized } = validateTaskPayload(req.body, {
    isUpdate: true,
  });

  if (!isValid) {
    return next(new AppError(400, errors[0], errors));
  }

  req.validatedBody = sanitized;
  return next();
};

export const validateUpdateStatusBody = (req, _res, next) => {
  const { isValid, errors, sanitized } = validateStatusPayload(req.body);

  if (!isValid) {
    return next(new AppError(400, errors[0], errors));
  }

  req.validatedBody = sanitized;
  return next();
};

export const validateBulkStatusBody = (req, _res, next) => {
  const { isValid, errors, sanitized } = validateBulkStatusPayload(req.body);

  if (!isValid) {
    return next(new AppError(400, errors[0], errors));
  }

  req.validatedBody = sanitized;
  return next();
};

export const validateTaskQuery = (req, _res, next) => {
  const { isValid, errors, filters } = validateFilterQuery(req.query);

  if (!isValid) {
    return next(new AppError(400, errors[0], errors));
  }

  req.taskFilters = filters;
  return next();
};
