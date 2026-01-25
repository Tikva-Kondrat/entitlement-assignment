# Entitlements

A full-stack application for managing entitlements, built with:

- **Backend**: Node.js + Express + TypeScript + Prisma + PostgreSQL
- **Frontend**: Next.js + TypeScript

## Project Structure

```
entitlements/
├── backend/          # Express API server
│   ├── prisma/       # Database schema and migrations
│   └── src/          # Source code
└── frontend/         # Next.js application
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Docker and Docker Compose (for PostgreSQL database)

### Database Setup

1. Start the PostgreSQL database using Docker Compose:
   ```bash
   docker-compose up -d
   ```

   This will start a PostgreSQL container on port `5432` with:
   - Database: `entitlements_db`
   - User: `entitlements_user`
   - Password: `entitlements_password`

2. The database will be automatically created when the container starts.

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. The `.env` file is already configured with the database connection string:
   ```
   DATABASE_URL=postgresql://entitlements_user:entitlements_password@localhost:5432/entitlements_db
   ```

4. Run database migrations:
   ```bash
   npm run db:migrate
   ```

5. (Optional) Seed the database with sample data:
   ```bash
   npm run db:seed
   ```

6. Generate Prisma Client:
   ```bash
   npm run db:generate
   ```

7. Start the development server:
   ```bash
   npm run dev
   ```

The backend API will be available at `http://localhost:3001`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000`

## Development

Both servers can run simultaneously. The frontend can make API calls to the backend at `http://localhost:3001`.

## Scripts

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:migrate` - Run database migrations
- `npm run db:generate` - Generate Prisma Client
- `npm run db:seed` - Seed database with sample data
- `npm run db:studio` - Open Prisma Studio (database GUI)

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
