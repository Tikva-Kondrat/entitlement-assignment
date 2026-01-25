import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors';
import { isPrismaError, PrismaError } from '../types/prisma.types';

/**
 * Global error handling middleware
 * Handles all errors thrown in async route handlers
 */
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  // If error is an instance of AppError, use its statusCode
  if (err instanceof AppError) {
    // Log error for debugging (in production, use a proper logger)
    console.error('Error:', {
      name: err.name,
      message: err.message,
      statusCode: err.statusCode,
      path: req.path,
      method: req.method,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });

    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
  }

  // Handle Prisma errors
  if (isPrismaError(err)) {
    const prismaError: PrismaError = err;
    let statusCode = 500;
    let errorMessage = 'Database error';

    switch (prismaError.code) {
      case 'P2025':
        // Record not found
        statusCode = 404;
        errorMessage = 'Record not found';
        break;
      case 'P2002':
        // Unique constraint violation
        statusCode = 409;
        errorMessage = 'A record with this value already exists';
        break;
      case 'P2003':
        // Foreign key constraint violation
        statusCode = 400;
        errorMessage = 'Invalid reference to related record';
        break;
      default:
        errorMessage = prismaError.message || 'Database error';
    }

    console.error('Prisma Error:', {
      code: prismaError.code,
      message: errorMessage,
      statusCode,
      path: req.path,
      method: req.method,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });

    return res.status(statusCode).json({
      success: false,
      error: errorMessage,
    });
  }

  // Fallback for non-AppError instances (backward compatibility)
  let statusCode = 500;
  const errorMessage = err.message || 'Internal server error';

  // Map error messages to HTTP status codes based on existing patterns
  if (err.message === 'User not found' || err.message === 'Entitlement not found') {
    statusCode = 404;
  } else if (
    err.message === 'Email already exists' ||
    err.message.includes('already exists')
  ) {
    statusCode = 409;
  } else if (
    err.message === 'Email and name are required' ||
    err.message.includes('required') ||
    err.message.includes('Invalid') ||
    err.message.includes('must be after') ||
    err.message.includes('At least one feature') ||
    err.message.includes('At least one userId') ||
    err.message.includes('must be an array')
  ) {
    statusCode = 400;
  }

  // Log error for debugging (in production, use a proper logger)
  console.error('Error:', {
    message: errorMessage,
    statusCode,
    path: req.path,
    method: req.method,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: errorMessage,
  });
};
