import { Request, Response } from 'express';
import { z, ZodError } from 'zod';
import { sendError, sendResponse } from '../../../Utils/response';
import * as commentService from './comment.service';

const contentSchema = z.object({
  content: z.string().trim().min(1),
});

const getAuthUserId = (req: Request) => {
  const authUser = (req as any).user;
  return authUser?.id ? String(authUser.id) : null;
};

const handleZodError = (res: Response, error: ZodError) =>
  sendError(res, {
    success: false,
    statusCode: 400,
    message: 'Validation failed',
    details: error.errors.map((item) => `${item.path.join('.')}: ${item.message}`).join(', '),
  });

export const addComment = async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const postId = req.params.postId;
    const parsed = contentSchema.parse(req.body);

    const comment = await commentService.createComment(postId, userId, parsed.content);

    return sendResponse(res, {
      success: true,
      statusCode: 201,
      message: 'Comment added successfully',
      data: comment,
    });
  } catch (error) {
    if (error instanceof ZodError) return handleZodError(res, error);
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to add comment',
      details: (error as Error).message,
    });
  }
};

export const addReply = async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const commentId = req.params.commentId;
    const parsed = contentSchema.parse(req.body);

    const reply = await commentService.createReply(commentId, userId, parsed.content);

    return sendResponse(res, {
      success: true,
      statusCode: 201,
      message: 'Reply added successfully',
      data: reply,
    });
  } catch (error) {
    if (error instanceof ZodError) return handleZodError(res, error);
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to add reply',
      details: (error as Error).message,
    });
  }
};

export const toggleLikeComment = async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const commentId = req.params.id;
    const result = await commentService.toggleLikeComment(commentId, userId);

    if (result.status === 'not_found') {
      return sendError(res, {
        success: false,
        statusCode: 404,
        message: 'Comment not found',
      });
    }

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: result.status === 'liked' ? 'Comment liked' : 'Comment unliked',
    });
  } catch (error) {
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Action failed',
      details: (error as Error).message,
    });
  }
};

export const toggleLikeReply = async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const replyId = req.params.id;
    const result = await commentService.toggleLikeReply(replyId, userId);

    if (result.status === 'not_found') {
      return sendError(res, {
        success: false,
        statusCode: 404,
        message: 'Reply not found',
      });
    }

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: result.status === 'liked' ? 'Reply liked' : 'Reply unliked',
    });
  } catch (error) {
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Action failed',
      details: (error as Error).message,
    });
  }
};

export const getCommentLikes = async (req: Request, res: Response) => {
  try {
    const result = await commentService.getCommentLikes(req.params.id);

    if (result.status === 'not_found') {
      return sendError(res, {
        success: false,
        statusCode: 404,
        message: 'Comment not found',
      });
    }

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'Comment likes fetched successfully',
      data: result.likes,
    });
  } catch (error) {
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to fetch likes',
      details: (error as Error).message,
    });
  }
};

export const getReplyLikes = async (req: Request, res: Response) => {
  try {
    const result = await commentService.getReplyLikes(req.params.id);

    if (result.status === 'not_found') {
      return sendError(res, {
        success: false,
        statusCode: 404,
        message: 'Reply not found',
      });
    }

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'Reply likes fetched successfully',
      data: result.likes,
    });
  } catch (error) {
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to fetch likes',
      details: (error as Error).message,
    });
  }
};

export const getCommentsByPost = async (req: Request, res: Response) => {
  try {
    const { limit, cursor } = req.query;
    const userId = getAuthUserId(req);
    const comments = await commentService.getCommentsByPost(
      req.params.postId,
      limit ? parseInt(limit as string) : 10,
      cursor as string | undefined,
      userId
    );

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'Comments fetched successfully',
      data: comments,
    });
  } catch (error) {
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to fetch comments',
      details: (error as Error).message,
    });
  }
};

export const getRepliesByComment = async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    const replies = await commentService.getRepliesByComment(req.params.commentId, userId);

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'Replies fetched successfully',
      data: replies,
    });
  } catch (error) {
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to fetch replies',
      details: (error as Error).message,
    });
  }
};
