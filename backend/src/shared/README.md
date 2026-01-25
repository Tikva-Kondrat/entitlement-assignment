# Shared Module

This folder contains shared code that is used across multiple modules in the backend application.

## Structure

```
shared/
├── types/           # Shared TypeScript types and interfaces
├── errors/          # Custom error classes
├── middleware/      # Shared Express middleware
├── utils/           # Utility functions and constants
└── index.ts         # Central export point
```

## Usage

Import from the shared module:

```typescript
// Import types
import { ApiResponse, PaginatedResponse } from '@/shared/types';

// Import errors
import { NotFoundError, BadRequestError } from '@/shared/errors';

// Import utilities
import { validators, FEATURES, HTTP_STATUS } from '@/shared/utils';

// Import middleware
import { errorHandler } from '@/shared/middleware/errorHandler';

// Or import everything from the main index
import { AppError, ApiResponse, validators } from '@/shared';
```

## Contents

### Types (`types/`)
- `ApiResponse<T>` - Standard API response format
- `PaginatedResponse<T>` - Paginated response format
- `PaginationParams` - Pagination query parameters
- `PrismaError` - Prisma error type definitions

### Errors (`errors/`)
- `AppError` - Base error class
- `NotFoundError` - 404 errors
- `BadRequestError` - 400 errors
- `ConflictError` - 409 errors
- `ValidationError` - Validation errors
- `UnauthorizedError` - 401 errors
- `ForbiddenError` - 403 errors

### Middleware (`middleware/`)
- `errorHandler` - Global error handling middleware

### Utils (`utils/`)
- `validators` - Validation utility functions
- `FEATURES` - Feature ID constants
- `USER_TIERS` - User tier constants
- `HTTP_STATUS` - HTTP status code constants
- `PAGINATION` - Pagination default values
