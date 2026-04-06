import jwt from 'jsonwebtoken';
import { User } from './user.model';
import { RegisterUserInput } from './user.interface';

type SigninInput = {
  email: string;
  password: string;
};

type ProfileUpdates = {
  firstName?: string;
  lastName?: string;
};

const JWT_SECRET = process.env.JWT_TOKEN_SECRET || 'buddy_script_backend_token_secret';

export const registerUser = async (payload: RegisterUserInput) => {
  const existingUser = await User.findOne({ email: payload.email.toLowerCase().trim() }).select('_id');
  if (existingUser) {
    return { status: 'email_exists' as const };
  }

  const user = new User({
    ...payload,
    email: payload.email.toLowerCase().trim(),
  });
  await user.save();
  return { status: 'ok' as const, user };
};

export const loginUser = async (payload: SigninInput) => {
  const user = await User.findOne({ email: payload.email.toLowerCase().trim() });
  if (!user) {
    return { status: 'not_found' as const };
  }

  if (!(await user.comparePassword(payload.password))) {
    return { status: 'invalid_password' as const };
  }

  const token = jwt.sign({ id: user._id }, JWT_SECRET, {
    expiresIn: '7d',
  });

  return { status: 'ok' as const, user, token };
};

export const getMyProfile = async (userId: string) => {
  return User.findById(userId).select('-password').lean();
};

export const updateProfile = async (userId: string, updates: ProfileUpdates) => {
  return User.findByIdAndUpdate(userId, updates, { new: true })
    .select('-password')
    .lean();
};
