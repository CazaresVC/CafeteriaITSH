# ==========================================
# ETAPA 1: Construcción del frontend
# ==========================================
FROM node:22.13.1-bookworm-slim AS frontend-builder

WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./frontend/

RUN npm ci --prefix frontend --no-audit --no-fund

COPY frontend/ ./frontend/

RUN npm run build --prefix frontend


# ==========================================
# ETAPA 2: Construcción del backend
# ==========================================
FROM node:22.13.1-bookworm-slim AS backend-builder

WORKDIR /app

COPY backend/package.json backend/package-lock.json ./backend/

RUN npm ci --prefix backend --no-audit --no-fund

COPY backend/ ./backend/

RUN npm run build --prefix backend


# ==========================================
# ETAPA 3: Imagen de producción
# ==========================================
FROM node:22.13.1-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --chown=node:node backend/package.json backend/package-lock.json ./backend/

USER node

RUN npm ci --omit=dev --prefix backend --no-audit --no-fund

COPY --from=backend-builder --chown=node:node /app/backend/dist ./backend/dist

COPY --from=frontend-builder --chown=node:node /app/frontend/dist ./frontend/dist

COPY --chown=node:node database/migrations/001_crear_esquema.sql ./database/migrations/
COPY --chown=node:node database/migrations/002_seed_inicial.sql ./database/migrations/
COPY --chown=node:node database/migrations/004_notificaciones.sql ./database/migrations/
COPY --chown=node:node database/migrations/006_privacidad.sql ./database/migrations/

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD node -e "require('node:http').get('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health', (res) => process.exit(res.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "backend/dist/server.js"]
