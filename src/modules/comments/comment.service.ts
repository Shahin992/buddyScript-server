import { Comment } from './comment.model';
import { Reply } from './reply.model';
import { Like, LikeType } from '../likes/like.model';
import { Post } from '../posts/post.model';
import mongoose from 'mongoose';

export const createComment = async (postId: string, authorId: string, content: string) => {
  const comment = await Comment.create({
    post: postId,
    author: authorId,
    content,
  });

  await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } });

  return comment.populate('author', 'firstName lastName avatar');
};

export const createReply = async (commentId: string, authorId: string, content: string) => {
  const reply = await Reply.create({
    comment: commentId,
    author: authorId,
    content,
  });

  await Comment.findByIdAndUpdate(commentId, { $inc: { repliesCount: 1 } });

  return (await reply.populate('author', 'firstName lastName avatar'));
};


export const toggleLikeComment = async (commentId: string, userId: string) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const comment = await Comment.findById(commentId).session(session);
    if (!comment) {
      await session.abortTransaction();
      session.endSession();
      return { status: 'not_found' as const };
    }

    const existingLike = await Like.findOne({
      user: userId,
      targetId: commentId,
      targetType: LikeType.COMMENT,
    }).session(session);

    if (existingLike) {
      await Like.deleteOne({ _id: existingLike._id }).session(session);
      await Comment.findByIdAndUpdate(commentId, { $inc: { likesCount: -1 } }, { session });
    } else {
      await Like.create([{ user: userId, targetId: commentId, targetType: LikeType.COMMENT }], {
        session,
      });
      await Comment.findByIdAndUpdate(commentId, { $inc: { likesCount: 1 } }, { session });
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

export const getCommentLikes = async (commentId: string) => {
  const comment = await Comment.findById(commentId);
  if (!comment) return { status: 'not_found' as const };

  const likes = await Like.find({ targetId: commentId, targetType: LikeType.COMMENT })
    .populate('user', 'firstName lastName avatar')
    .lean();

  return { status: 'ok' as const, likes: likes.map((l) => l.user) };
};

export const toggleLikeReply = async (replyId: string, userId: string) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const reply = await Reply.findById(replyId).session(session);
    if (!reply) {
      await session.abortTransaction();
      session.endSession();
      return { status: 'not_found' as const };
    }

    const existingLike = await Like.findOne({
      user: userId,
      targetId: replyId,
      targetType: LikeType.REPLY,
    }).session(session);

    if (existingLike) {
      await Like.deleteOne({ _id: existingLike._id }).session(session);
      await Reply.findByIdAndUpdate(replyId, { $inc: { likesCount: -1 } }, { session });
    } else {
      await Like.create([{ user: userId, targetId: replyId, targetType: LikeType.REPLY }], {
        session,
      });
      await Reply.findByIdAndUpdate(replyId, { $inc: { likesCount: 1 } }, { session });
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

export const getReplyLikes = async (replyId: string) => {
  const reply = await Reply.findById(replyId);
  if (!reply) return { status: 'not_found' as const };

  const likes = await Like.find({ targetId: replyId, targetType: LikeType.REPLY })
    .populate('user', 'firstName lastName avatar')
    .lean();

  return { status: 'ok' as const, likes: likes.map((l) => l.user) };
};

export const getCommentsByPost = async (
  postId: string,
  limit: number = 10,
  cursor?: string,
  userId?: string | null
) => {
  const query: any = { post: postId };
  if (cursor) {
    query._id = { $lt: cursor };
  }

  const comments = await Comment.find(query)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .populate('author', 'firstName lastName avatar')
    .lean();

  if (!userId) return comments;

  return await Promise.all(
    comments.map(async (comment: any) => {
      const isLiked = await Like.exists({
        user: userId,
        targetId: comment._id,
        targetType: LikeType.COMMENT,
      });
      return { ...comment, isLiked: !!isLiked };
    })
  );
};

export const getRepliesByComment = async (commentId: string, userId?: string | null) => {
  const replies = await Reply.find({ comment: commentId })
    .sort({ createdAt: 1 })
    .populate('author', 'firstName lastName avatar')
    .lean();

  if (!userId) return replies;

  return await Promise.all(
    replies.map(async (reply: any) => {
      const isLiked = await Like.exists({
        user: userId,
        targetId: reply._id,
        targetType: LikeType.REPLY,
      });
      return { ...reply, isLiked: !!isLiked };
    })
  );
};
