# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package and TypeScript config files
COPY package*.json ./
COPY prisma.config.ts ./
COPY tsconfig.json ./
COPY tsconfig.build.json ./

# Install all dependencies (including dev dependencies for build)
RUN npm ci

# Copy Prisma schema and config
COPY prisma ./prisma

# Generate Prisma Client
RUN npx prisma generate

# Copy source code
COPY src ./src

# Build TypeScript
RUN npm run build

# Stage 2: Production
FROM node:20-alpine AS production

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma

# Install production dependencies
# Note: @prisma/client and @prisma/adapter-pg are production dependencies
RUN npm ci --omit=dev && \
    npm cache clean --force

# Generate Prisma Client in production image (Alpine). Must run after npm ci
# so node_modules exists; schema outputs to node_modules/.prisma/client.
RUN npx prisma generate

# Copy built application
COPY --from=builder /app/dist ./dist

# Use built-in non-root node user for security
RUN chown -R node:node /app

USER node

# Expose port
EXPOSE 4000

# Health check
# Uses PORT environment variable (defaults to 4000 if not set)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get(`http://localhost:${process.env.PORT || 4000}/health`, (r) => process.exit(r.statusCode === 200 ? 0 : 1))"

# Start the application
CMD ["node", "dist/index.js"]
