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
import { NullableString } from '@/shared/types';

// Import errors
import { NotFoundError, BadRequestError, ConflictError } from '@/shared/errors';

// Import utilities
import { validators, USER_TIERS } from '@/shared/utils';

// Import middleware
import { errorHandler } from '@/shared/middleware/errorHandler';

// Or import everything from the main index
import { AppError, NullableString, validators, USER_TIERS } from '@/shared';
```

## Contents

### Types (`types/`)
- `NullableString` - Type alias for `string | null`
- `PrismaError` - Prisma error type definitions

### Errors (`errors/`)
- `AppError` - Base error class
- `NotFoundError` - 404 errors
- `BadRequestError` - 400 errors
- `ConflictError` - 409 errors

### Middleware (`middleware/`)
- `errorHandler` - Global error handling middleware

### Utils (`utils/`)
- `validators` - Validation utility functions
- `USER_TIERS` - User tier constants (`FREE`, `PREMIUM`)
- `UserTier` - Type for user tiers
