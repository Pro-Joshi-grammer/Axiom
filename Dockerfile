# ==========================================
# STAGE 1: Build the React Frontend
# ==========================================
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend

# Copy frontend packages
COPY frontend/package*.json ./
RUN npm ci

# Copy frontend source and build assets
COPY frontend/ ./
RUN npm run build

# ==========================================
# STAGE 2: Build the Node/Express Backend
# ==========================================
FROM node:18-alpine AS backend-builder
WORKDIR /app/backend

# Copy backend packages
COPY backend/package*.json ./
RUN npm ci

# Copy backend source and compile TS to JS
COPY backend/ ./
RUN npm run build

# ==========================================
# STAGE 3: Final Production Runner
# ==========================================
FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

# Copy compiled backend code and node_modules
COPY --from=backend-builder /app/backend/dist ./backend/dist
COPY --from=backend-builder /app/backend/package*.json ./backend/
COPY --from=backend-builder /app/backend/data ./backend/data

# Install production-only dependencies for the backend
WORKDIR /app/backend
RUN npm ci --only=production

# Copy compiled static frontend assets
WORKDIR /app
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

# Expose port
EXPOSE 3001

# Start the server
WORKDIR /app/backend
CMD ["node", "dist/backend/src/server.js"]
