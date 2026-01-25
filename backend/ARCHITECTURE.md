# Backend Architecture

This backend follows a layered architecture pattern with clear separation of concerns.

## Architecture Layers

### 1. Controllers Layer (`src/controllers/`)
- **Responsibility**: Handle HTTP requests and responses
- **What it does**:
  - Receives HTTP requests
  - Calls appropriate service methods
  - Formats and returns HTTP responses
  - Handles HTTP-specific error codes (404, 400, 409, 500)

**Files:**
- `users.controller.ts` - User endpoints
- `entitlements.controller.ts` - Entitlement endpoints
- `assignments.controller.ts` - Assignment endpoints

### 2. Services Layer (`src/services/`)
- **Responsibility**: Business logic and validation
- **What it does**:
  - Implements business rules
  - Validates input data
  - Orchestrates repository calls
  - Throws domain-specific errors

**Files:**
- `user.service.ts` - User business logic
- `entitlement.service.ts` - Entitlement business logic
- `assignment.service.ts` - Assignment business logic

**Example Service Methods:**
```typescript
// UserService
- getAllUsers()
- getUserById(id)
- createUser(data) // Validates email uniqueness
- updateUser(id, data) // Validates user exists
- deleteUser(id) // Validates user exists
```

### 3. Repository Layer (`src/repositories/`)
- **Responsibility**: Data access and database operations
- **What it does**:
  - Abstracts Prisma database operations
  - Handles data queries
  - Manages database relationships
  - Provides reusable data access methods

**Files:**
- `user.repository.ts` - User data access
- `entitlement.repository.ts` - Entitlement data access
- `assignment.repository.ts` - Assignment data access

**Example Repository Methods:**
```typescript
// UserRepository
- findAll(includeEntitlements)
- findById(id, includeEntitlements)
- findByEmail(email)
- create(data)
- update(id, data)
- delete(id)
- exists(id)
```

### 4. Database Layer (`src/lib/prisma.ts`)
- **Responsibility**: Database connection and Prisma client
- **What it does**:
  - Initializes Prisma client with PostgreSQL adapter
  - Manages database connection pool
  - Handles graceful shutdown

## Data Flow

```
HTTP Request
    ↓
Controller (HTTP handling)
    ↓
Service (Business logic & validation)
    ↓
Repository (Data access)
    ↓
Prisma Client (Database)
    ↓
PostgreSQL Database
```

## Benefits of This Architecture

1. **Separation of Concerns**: Each layer has a single, well-defined responsibility
2. **Testability**: Easy to mock repositories for unit testing services
3. **Maintainability**: Changes to database schema only affect repositories
4. **Reusability**: Services can be reused across different controllers
5. **Scalability**: Easy to add caching, logging, or other cross-cutting concerns

## Example: Creating a User

```typescript
// 1. Controller receives request
POST /api/admin/users
Body: { email: "user@example.com", name: "John Doe" }

// 2. Controller calls service
userService.createUser({ email, name })

// 3. Service validates and calls repository
- Validates email and name are provided
- Checks if email already exists
- Calls repository.create()

// 4. Repository executes database operation
userRepository.create(data)

// 5. Response flows back up
Repository → Service → Controller → HTTP Response
```

## Error Handling

- **Controllers**: Convert service errors to appropriate HTTP status codes
- **Services**: Throw domain-specific errors (e.g., "User not found", "Email already exists")
- **Repositories**: Let Prisma errors bubble up (handled by services)

## Dependency Injection

Services accept repositories as constructor parameters (optional), allowing for:
- Easy testing with mock repositories
- Flexible dependency management
- Better code organization

Example:
```typescript
// Default usage
const userService = new UserService();

// With custom repository (for testing)
const mockRepo = new MockUserRepository();
const userService = new UserService(mockRepo);
```
