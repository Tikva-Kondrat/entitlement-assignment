# Backend Tests

This directory contains all test files for the backend.

## Test Structure

- **Unit Tests**: Located in `src/tests/` mirroring the source code structure
- **Setup**: `setup.ts` - Jest configuration that runs before all tests

## Running Tests

```bash
npm test              # Run all tests
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Run tests with coverage report
```

## Test Coverage

Tests are written for:

1. **Mobile Entitlement Service** (`src/tests/modules/mobile/services/entitlement.service.test.ts`)
   - User not found scenarios
   - Free tier with no entitlements
   - Premium tier detection (via flag and feature)
   - Feature merging from multiple entitlements
   - Entitlement deduplication
   - Date range calculations
   - Group-based entitlements
   - Feature sorting

2. **Mobile Entitlement Controller** (`src/tests/modules/mobile/controllers/entitlements.controller.test.ts`)
   - Valid userId handling
   - Invalid userId validation (empty, whitespace, null, missing)
   - UserId trimming
   - Error propagation from service

## Test Framework

- **Jest**: Test runner and assertion library
- **ts-jest**: TypeScript support for Jest
- **Supertest**: HTTP assertion library (for integration tests)

## Directory Structure

```
src/tests/
├── setup.ts                                    # Jest setup file
├── modules/
│   └── mobile/
│       ├── controllers/
│       │   └── entitlements.controller.test.ts
│       └── services/
│           └── entitlement.service.test.ts
└── README.md                                   # This file
```
