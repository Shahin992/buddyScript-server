declare namespace Express {
  interface Request {
    user?: {
      id?: string;
      firstName?: string;
      lastName?: string;
      email?: string;
      [key: string]: unknown;
    };
  }
}
