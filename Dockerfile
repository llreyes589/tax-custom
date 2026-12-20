# Build the Angular client and Nest API, then run both from one Render web
# service. Render injects PORT at runtime, which the Nest bootstrap reads.
FROM node:20-alpine AS frontend-build
WORKDIR /build/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build -- --configuration production

FROM node:20-alpine AS backend-build
WORKDIR /build/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY backend/ ./
RUN npm run build

FROM node:20-alpine AS production-dependencies
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:20-alpine
ENV NODE_ENV=production
WORKDIR /app

COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=backend-build /build/backend/dist ./dist
COPY --from=frontend-build /build/frontend/dist/frontend/browser ./public
COPY backend/package.json ./

USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
