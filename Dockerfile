# ===========================
# Stage 1: Builder
# ===========================
FROM node:25-alpine AS builder

# Build arguments for Next.js public env vars
ARG NEXT_PUBLIC_API_URL=http://35.176.76.88:5000
ARG NEXT_PUBLIC_BACKEND_URL=http://35.176.76.88:5000

# Install build tools
RUN apk add --no-cache bash git python3 make g++

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including devDependencies for build)
RUN npm ci

# Copy source code
COPY . .

# Set env vars for build
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_BACKEND_URL=$NEXT_PUBLIC_BACKEND_URL

# Build the application
RUN npm run build

# ===========================
# Stage 2: Production Runner
# ===========================
FROM node:25-alpine AS runner

WORKDIR /app

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy package files
COPY package*.json ./

# Install production dependencies + TypeScript for runtime
RUN npm ci --omit=dev && npm install typescript && npm cache clean --force

# Copy built application
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/next.config.js ./

# Set correct permissions
RUN chown -R nextjs:nodejs /app
USER nextjs

# Expose port 3001 (Admin Panel/CRM Service)
EXPOSE 3001

# Set environment variables
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Start the application
CMD ["npm", "start"]
