import { Request, Response } from 'express';
import { z, ZodError } from 'zod';
import { getMyProfile, loginUser, registerUser, updateProfile } from './user.service';
import { sendError, sendResponse } from '../../../Utils/response';

const signupSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  avatar: z.string().optional(),
});

const signinSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const updateProfileSchema = z
  .object({
    firstName: z.string().trim().min(1).optional(),
    lastName: z.string().trim().min(1).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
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

export const signup = async (req: Request, res: Response) => {
  try {
    const parsed = signupSchema.parse(req.body);
    const result = await registerUser(parsed);

    if (result.status === 'email_exists') {
      return sendError(res, {
        success: false,
        statusCode: 409,
        message: 'Email already exists',
      });
    }

    const { password: _password, ...safeUser } = result.user.toObject();
    return sendResponse(res, {
      success: true,
      statusCode: 201,
      message: 'User registered successfully',
      data: safeUser,
    });
  } catch (error) {
    if (error instanceof ZodError) return handleZodError(res, error);
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to create user',
      details: (error as Error).message,
    });
  }
};

export const signin = async (req: Request, res: Response) => {
  try {
    const parsed = signinSchema.parse(req.body);
    const result = await loginUser(parsed);

    if (result.status === 'not_found') {
      return sendError(res, {
        success: false,
        statusCode: 404,
        message: 'User not found',
      });
    }

    if (result.status === 'invalid_password') {
      return sendError(res, {
        success: false,
        statusCode: 401,
        message: 'Invalid password',
      });
    }

    const { password: _password, ...safeUser } = result.user.toObject();
    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'User logged in successfully',
      data: safeUser,
      token: result.token,
    });
  } catch (error) {
    if (error instanceof ZodError) return handleZodError(res, error);
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to login user',
      details: (error as Error).message,
    });
  }
};

export const logout = async (_req: Request, res: Response) => {
  try {
    res.clearCookie('buddy_script_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'User logged out successfully',
    });
  } catch (error) {
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to logout user',
      details: (error as Error).message,
    });
  }
};

export const getMyProfileHandler = async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return sendError(res, {
        success: false,
        statusCode: 401,
        message: 'You have no access to this route',
      });
    }

    const user = await getMyProfile(userId);
    if (!user) {
      return sendError(res, {
        success: false,
        statusCode: 404,
        message: 'User not found',
      });
    }

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'Profile fetched successfully',
      data: user,
    });
  } catch (error) {
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to fetch profile',
      details: (error as Error).message,
    });
  }
};

export const updateProfileHandler = async (req: Request, res: Response) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return sendError(res, {
        success: false,
        statusCode: 401,
        message: 'You have no access to this route',
      });
    }

    const parsed = updateProfileSchema.parse(req.body);
    const user = await updateProfile(userId, parsed);

    if (!user) {
      return sendError(res, {
        success: false,
        statusCode: 404,
        message: 'User not found',
      });
    }

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: 'Profile updated successfully',
      data: user,
    });
  } catch (error) {
    if (error instanceof ZodError) return handleZodError(res, error);
    return sendError(res, {
      success: false,
      statusCode: 500,
      message: 'Failed to update profile',
      details: (error as Error).message,
    });
  }
};
