import { Schema, model } from 'mongoose';
import { IPost, PostPrivacy } from './post.interface';

const postSchema = new Schema<IPost>(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    images: [{ type: String }],
    privacy: {
      type: String,
      enum: Object.values(PostPrivacy),
      default: PostPrivacy.PUBLIC,
    },
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

postSchema.index({ author: 1 });
postSchema.index({ privacy: 1 });
postSchema.index({ createdAt: -1 });

export const Post = model<IPost>('Post', postSchema);
