# ============================================================
# Tools Orbitan - Production Dockerfile for Coolify
# ============================================================

# Stage 1: Build frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install --production=false

COPY frontend/ ./
RUN npm run build

# Stage 2: Backend production
FROM node:20-alpine

# Install build tools needed for better-sqlite3
RUN apk add --no-cache python3 make g++ sqlite wget

WORKDIR /app

# Copy backend
COPY backend/package.json backend/package-lock.json* ./
RUN npm install --production

COPY backend/ ./

# Copy frontend build
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

# Create required directories
RUN mkdir -p /app/data /app/exports && \
    chmod -R 777 /app/data /app/exports

# Environment variables
ENV NODE_ENV=production
ENV PORT=3001

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

# Expose port
EXPOSE 3001

# Start
CMD ["node", "src/index.js"]
