# Build stage
FROM node:22-slim AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY server/package.json server/package-lock.json ./server/
COPY client/package.json client/package-lock.json ./client/
COPY shared/package.json ./shared/

RUN npm --prefix server ci && npm --prefix client ci

COPY shared ./shared
COPY server ./server
COPY client ./client

RUN npm --prefix server run build && npm --prefix client run build

# Production runtime stage (runs cleanly with zero secret keys)
FROM node:22-slim
WORKDIR /app

ENV NODE_ENV=production \
    PORT=4000 \
    CLIENT_URL=http://localhost:4000 \
    CORS_ORIGIN=http://localhost:4000 \
    NEWS_PROVIDER=auto

COPY package.json ./
COPY server/package.json server/package-lock.json ./server/
COPY shared/package.json ./shared/

RUN npm --prefix server ci --omit=dev

COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/client/dist ./client/dist
COPY --from=builder /app/shared ./shared

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/dist/server/src/index.js"]
