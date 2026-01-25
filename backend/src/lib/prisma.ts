import { PrismaClient } from '.prisma/client/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import dotenv from 'dotenv';

// Load environment variables first
dotenv.config();

// Get DATABASE_URL from environment
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL environment variable is not set');
}

// Ensure DATABASE_URL is a string and properly formatted
const connectionString = String(databaseUrl).trim();

// Validate connection string format
if (!connectionString.startsWith('postgresql://') && !connectionString.startsWith('postgres://')) {
  throw new Error('DATABASE_URL must start with postgresql:// or postgres://');
}

// Create PostgreSQL connection pool
const pool = new Pool({
  connectionString: connectionString,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Handle pool errors
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// Create Prisma adapter
const adapter = new PrismaPg(pool);

// Create and export Prisma client instance
export const prisma = new PrismaClient({ adapter });

// Test connection on startup (optional, for debugging)
if (process.env.NODE_ENV === 'development') {
  pool.query('SELECT NOW()')
    .then(() => {
      console.log('✅ Database connection successful');
    })
    .catch((err) => {
      console.error('❌ Database connection failed:', err.message);
    });
}

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
  await pool.end();
});
