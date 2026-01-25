/**
 * Custom application error classes
 * These provide structured error handling with HTTP status codes
 */

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
    this.name = 'NotFoundError';
  }
}

export class BadRequestError extends AppError {
  constructor(message: string = 'Bad request') {
    super(message, 400);
    this.name = 'BadRequestError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Conflict') {
    super(message, 409);
    this.name = 'ConflictError';
  }
}

export class InternalServerError extends AppError {
  constructor(message: string = 'Internal server error') {
    super(message, 500);
    this.name = 'InternalServerError';
  }
}

export class ValidationError extends BadRequestError {
  constructor(message: string = 'Validation error') {
    super(message);
    this.name = 'ValidationError';
  }
}

// --------------------------------------------------------------------------
//  according to the task assignment no authentication is required
// --------------------------------------------------------------------------
//
// export class UnauthorizedError extends AppError {
//   constructor(message: string = 'Unauthorized') {
//     super(message, 401);
//     this.name = 'UnauthorizedError';
//   }
// }
//
// export class ForbiddenError extends AppError {
//   constructor(message: string = 'Forbidden') {
//     super(message, 403);
//     this.name = 'ForbiddenError';
//   }
// }
