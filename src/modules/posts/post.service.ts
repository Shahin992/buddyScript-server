import { Post } from './post.model';
import { IPost, PostCreateInput, PostPrivacy } from './post.interface';
import { Like, LikeType } from '../likes/like.model';
import mongoose from 'mongoose';

export const createPost = async (authorId: string, payload: PostCreateInput) => {
  const post = await Post.create({
    ...payload,
    author: authorId,
  });
  return post.populate('author', 'firstName lastName avatar email');
};

export const getFeed = async (userId: string, limit: number = 10, cursor?: string) => {
  const query: any = {
    $or: [{ privacy: PostPrivacy.PUBLIC }, { author: userId }],
  };

  if (cursor) {
    query._id = { $lt: cursor };
  }

  const posts = await Post.find(query)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .populate('author', 'firstName lastName avatar')
    .lean();

  const formattedPosts = await Promise.all(
    posts.map(async (post: any) => {
      const isLiked = await Like.exists({
        user: new mongoose.Types.ObjectId(String(userId)),
        targetId: new mongoose.Types.ObjectId(String(post._id)),
        targetType: LikeType.POST,
      });
      return { ...post, isLiked: !!isLiked };
    })
  );

  return formattedPosts;
};

import { Types } from 'mongoose';

export const toggleLike = async (postId: string, userId: string) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const post = await Post.findById(postId).session(session);
    if (!post) {
      await session.abortTransaction();
      session.endSession();
      return { status: 'not_found' as const };
    }

    const existingLike = await Like.findOne({
      user: userId,
      targetId: postId,
      targetType: LikeType.POST,
    }).session(session);

    if (existingLike) {
      await Like.deleteOne({ _id: existingLike._id }).session(session);
      await Post.findByIdAndUpdate(postId, { $inc: { likesCount: -1 } }, { session });
    } else {
      await Like.create(
        [
          {
            user: userId,
            targetId: postId,
            targetType: LikeType.POST,
          },
        ],
        { session }
      );
      await Post.findByIdAndUpdate(postId, { $inc: { likesCount: 1 } }, { session });
    }

    await session.commitTransaction();
    session.endSession();
    return { status: existingLike ? ('unliked' as const) : ('liked' as const) };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

export const getPostLikes = async (postId: string) => {
  const post = await Post.findById(postId);
  if (!post) return { status: 'not_found' as const };

  const likes = await Like.find({ targetId: postId, targetType: LikeType.POST })
    .populate('user', 'firstName lastName avatar')
    .lean();

  return { status: 'ok' as const, likes: likes.map((l) => l.user) };
};
