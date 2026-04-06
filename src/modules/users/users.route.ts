import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddlewares';
import { getMyProfileHandler, updateProfileHandler } from './user.controller';

const router = Router();

router.get('/me', authenticate, getMyProfileHandler);
router.patch('/profile', authenticate, updateProfileHandler);

export default router;
