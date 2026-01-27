import {NextFunction, Request, Response} from 'express';
import {AppError} from '../errors';
import {Prisma} from "@prisma/client";

/**
 * Error response format
 */
interface ErrorResponse {
  error: string;
}

/**
 * Log error information for debugging
 */
function logError(err: Error, req: Request, statusCode: number, additionalInfo?: Record<string, unknown>) {
  const isDevelopment = process.env.NODE_ENV === 'development';

  console.error('Error:', {
    name: err.name,
    message: err.message,
    statusCode,
    path: req.path,
    method: req.method,
    ...additionalInfo,
    ...(isDevelopment && {stack: err.stack}),
  });
}

/**
 * Map Prisma error codes to HTTP status codes and user-friendly messages
 */
function handlePrismaError(prismaError: Prisma.PrismaClientKnownRequestError): { statusCode: number; message: string } {
  switch (prismaError.code) {
    case 'P2025':
      return {statusCode: 404, message: 'Record not found'};
    case 'P2002':
      return {statusCode: 409, message: 'A record with this value already exists'};
    case 'P2003': {
      return {statusCode: 404, message: "Related record(s) not found"};
    }
    default:
      return {statusCode: 500, message: prismaError.message || 'Database error'};
  }
}

/**
 * Global error handling middleware
 * Handles all errors thrown in async route handlers
 * Must be registered after all routes
 */
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {

  // Handle Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const {statusCode, message} = handlePrismaError(err);
    logError(err, req, statusCode, {code: err.code});
    const response: ErrorResponse = {error: message};
    res.status(statusCode).json(response);
    return;
  }

  // Handle AppError instances (custom application errors)
  if (err instanceof AppError) {
    logError(err, req, err.statusCode);
    const response: ErrorResponse = {error: err.message};
    res.status(err.statusCode).json(response);
    return;
  }

  // Handle unexpected errors (should not happen if all errors are properly wrapped)
  const statusCode = 500;
  const message = err.message || 'Internal server error';
  logError(err, req, statusCode);
  const response: ErrorResponse = {error: message};
  res.status(statusCode).json(response);

  // Call next to ensure Express knows error was handled
  next();
};
