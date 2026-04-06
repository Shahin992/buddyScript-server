import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './modules/users/user.route';
import userRoutes from './modules/users/users.route';
import uploadRoutes from './modules/upload/upload.route';
import postRoutes from './modules/posts/post.route';
import commentRoutes from './modules/comments/comment.route';
import { connectDB } from './config/db';

const app = express();
const PORT = process.env.PORT || 8000;

app.use(helmet());
app.use(express.json());
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);

app.get('/health-check', (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    message: 'OK',
  });
});

app.get('/', (_req: Request, res: Response) => {
  return res.status(200).json({
    success: true,
    message: 'Buddy Script backend is running',
  });
});

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Buddy Script backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start Buddy Script backend', error);
    process.exit(1);
  }
};

void startServer();
