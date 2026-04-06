import { Router } from 'express';
import { logout, signin, signup } from './user.controller';
import { authenticate } from '../../middleware/authMiddlewares';

import { loginLimiter } from '../../middleware/rateLimiter';
const router = Router();

router.post('/signup', signup);
router.post('/register', signup);
router.post('/signin', loginLimiter, signin);
router.post('/login', loginLimiter, signin);
router.post('/logout', authenticate, logout);

export default router;
