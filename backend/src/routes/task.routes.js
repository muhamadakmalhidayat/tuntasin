import { Router } from 'express';
import * as taskController from '../controllers/task.controller.js';
import {
  validateCreateTaskBody,
  validateTaskIdParam,
  validateTaskQuery,
  validateUpdateStatusBody,
  validateUpdateTaskBody,
} from '../middlewares/validateTask.js';

const router = Router();

// PENTING: /stats harus didefinisikan sebelum /:id agar tidak tertangkap sebagai parameter :id
router.get('/stats', taskController.getTaskStats);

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
