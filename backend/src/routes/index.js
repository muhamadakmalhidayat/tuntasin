import { Router } from 'express';
import { sequelize } from '../models/index.js';
import authRoutes from './auth.routes.js';
import taskRoutes from './task.routes.js';

const router = Router();

router.get('/health', async (_req, res) => {
  let databaseStatus = 'connected';

  try {
    await sequelize.authenticate();
  } catch {
    databaseStatus = 'disconnected';
  }

  return res.status(200).json({
    success: true,
    message: 'Server Tuntasin berjalan dengan sehat',
    data: {
      status: 'OK',
      app: 'Tuntasin API',
      database: databaseStatus,
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);

export default router;
