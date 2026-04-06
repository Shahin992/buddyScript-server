import { Schema, model } from 'mongoose';
import { IReply } from './comment.interface';

const replySchema = new Schema<IReply>(
  {
    comment: { type: Schema.Types.ObjectId, ref: 'Comment', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    likesCount: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

replySchema.index({ comment: 1 });
replySchema.index({ author: 1 });

export const Reply = model<IReply>('Reply', replySchema);
