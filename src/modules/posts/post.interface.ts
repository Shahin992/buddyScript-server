import { Document, Types } from 'mongoose';

export enum PostPrivacy {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
}

export interface IPost extends Document {
  author: Types.ObjectId;
  content: string;
  images?: string[];
  privacy: PostPrivacy;
  likesCount: number;
  commentsCount: number;
  isLiked?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type PostCreateInput = {
  content: string;
  privacy?: PostPrivacy;
  images?: string[];
};
