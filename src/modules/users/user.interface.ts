import { Document } from 'mongoose';

export interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  avatar?: string;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export type UserInput = {
  firstName: string;
  lastName: string;
  email: string;
};

export type RegisterUserInput = UserInput & {
  password: string;
  avatar?: string;
};
