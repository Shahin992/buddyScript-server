import { Schema, model } from 'mongoose';
import { IComment } from './comment.interface';

const commentSchema = new Schema<IComment>(
  {
    post: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    likesCount: { type: Number, default: 0 },
    repliesCount: { type: Number, default: 0 },

  },
  { timestamps: true, versionKey: false }
);

commentSchema.index({ post: 1 });
commentSchema.index({ author: 1 });

export const Comment = model<IComment>('Comment', commentSchema);
