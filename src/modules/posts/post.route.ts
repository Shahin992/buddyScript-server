import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddlewares';
import { spamLimiter } from '../../middleware/rateLimiter';
import * as postController from './post.controller';

const router = Router();

router.post('/', authenticate, spamLimiter, postController.createPost);
router.get('/', authenticate, postController.getPosts);
router.post('/:id/like', authenticate, postController.toggleLike);
router.get('/:id/likes', authenticate, postController.getPostLikes);

export default router;
