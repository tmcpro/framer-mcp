export type ErrorCode =
  | 'BAD_REQUEST'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'QUEUE_FULL'
  | 'TIMEOUT'
  | 'OFFLINE'
  | 'INTERNAL'
  | 'NOT_IMPLEMENTED'
  | 'UNAUTHORIZED'; // Added for auth

export class AppError extends Error {
  constructor(public code: ErrorCode, public message: string, public details?: any) {
    super(message);
  }
}

export const errorToHttp: Record<ErrorCode, number> = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  QUEUE_FULL: 429,
  TIMEOUT: 504,
  OFFLINE: 503,
  INTERNAL: 500,
  NOT_IMPLEMENTED: 501,
};
