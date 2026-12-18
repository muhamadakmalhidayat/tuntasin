import { Router } from 'express';
import * as taskController from '../controllers/task.controller.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import {
  validateBulkStatusBody,
  validateCreateTaskBody,
  validateTaskIdParam,
  validateTaskQuery,
  validateUpdateStatusBody,
  validateUpdateTaskBody,
} from '../middlewares/validateTask.js';

const router = Router();

// Seluruh endpoint tugas mewajibkan pengguna login agar data terpisah antar pengguna
router.use(authenticate);

// PENTING: /stats dan /bulk-status harus didefinisikan sebelum /:id
router.get('/stats', taskController.getTaskStats);
router.patch(
  '/bulk-status',
  validateBulkStatusBody,
  taskController.bulkUpdateTaskStatus
);

router.get('/', validateTaskQuery, taskController.getTasks);
router.post('/', validateCreateTaskBody, taskController.createTask);
router.get('/:id', validateTaskIdParam, taskController.getTaskDetail);
router.put(
  '/:id',
  validateTaskIdParam,
  validateUpdateTaskBody,
  taskController.updateTask
);
router.patch(
  '/:id/status',
  validateTaskIdParam,
  validateUpdateStatusBody,
  taskController.updateTaskStatus
);
router.delete('/:id', validateTaskIdParam, taskController.deleteTask);

export default router;
