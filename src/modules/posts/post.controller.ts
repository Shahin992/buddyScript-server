import { Request, Response } from 'express';
import { z, ZodError } from 'zod';
import { sendError, sendResponse } from '../../../Utils/response';
import * as postService from './post.service';
import { PostPrivacy } from './post.interface';

const postSchema = z.object({
  content: z.string().trim().min(1),
  privacy: z.nativeEnum(PostPrivacy).optional(),
  images: z.array(z.string()).optional(),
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

export const createPost = async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return sendError(res, {
        success: false,
        statusCode: 401,
        message: 'You have no access to this route',
      });
    }

    const parsed = postSchema.parse(req.body);
    const post = await postService.createPost(userId, parsed);

    return sendResponse(res, {
      success: true,
      statusCode: 201,
      message: 'Post created successfully',
      data: post,
    });
  } catch (error) {
    if (error instanceof ZodError) return handleZodError(res, error);
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to create post',
      details: (error as Error).message,
    });
  }
};

export const getPosts = async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return sendError(res, {
        success: false,
        statusCode: 401,
        message: 'You have no access to this route',
      });
    }

    const { limit, cursor } = req.query;
    const posts = await postService.getFeed(
      userId,
      limit ? parseInt(limit as string) : 10,
      cursor as string | undefined
    );

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'Posts fetched successfully',
      data: posts,
    });
  } catch (error) {
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to fetch posts',
      details: (error as Error).message,
    });
  }
};

export const toggleLike = async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return sendError(res, {
        success: false,
        statusCode: 401,
        message: 'You have no access to this route',
      });
    }

    const result = await postService.toggleLike(req.params.id, userId);

    if (result.status === 'not_found') {
      return sendError(res, {
        success: false,
        statusCode: 404,
        message: 'Post not found',
      });
    }

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: result.status === 'liked' ? 'Post liked' : 'Post unliked',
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

export const getPostLikes = async (req: Request, res: Response) => {
  try {
    const result = await postService.getPostLikes(req.params.id);

    if (result.status === 'not_found') {
      return sendError(res, {
        success: false,
        statusCode: 404,
        message: 'Post not found',
      });
    }

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'Post likes fetched successfully',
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
