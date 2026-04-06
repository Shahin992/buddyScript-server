import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddlewares';
import { spamLimiter } from '../../middleware/rateLimiter';
import * as commentController from './comment.controller';

const router = Router();

router.post('/posts/:postId/comment', authenticate, spamLimiter, commentController.addComment);

router.get('/posts/:postId/comments', commentController.getCommentsByPost);

router.post('/comment/:commentId/reply', authenticate, spamLimiter, commentController.addReply);

router.get('/comment/:commentId/replies', commentController.getRepliesByComment);

router.post('/:id/like', authenticate, commentController.toggleLikeComment);

router.post('/reply/:id/like', authenticate, commentController.toggleLikeReply);

router.get('/:id/likes', commentController.getCommentLikes);

router.get('/reply/:id/likes', commentController.getReplyLikes);

export default router;
