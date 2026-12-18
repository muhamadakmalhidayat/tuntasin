import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import {
  authenticate,
  validateLoginBody,
  validateRegisterBody,
} from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/register', validateRegisterBody, authController.register);
router.post('/login', validateLoginBody, authController.login);
router.get('/me', authenticate, authController.getMe);

export default router;
