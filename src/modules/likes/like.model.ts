import { Schema, model, Document, Types } from 'mongoose';

export enum LikeType {
  POST = 'POST',
  COMMENT = 'COMMENT',
  REPLY = 'REPLY'
}

export interface ILike extends Document {
  user: Types.ObjectId;
  targetId: Types.ObjectId;
  targetType: LikeType;
}

const likeSchema = new Schema<ILike>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    targetType: { type: String, enum: Object.values(LikeType), required: true }
  },
  { timestamps: true, versionKey: false }
);

likeSchema.index({ user: 1, targetId: 1 }, { unique: true });
likeSchema.index({ targetId: 1, targetType: 1 });

export const Like = model<ILike>('Like', likeSchema);
