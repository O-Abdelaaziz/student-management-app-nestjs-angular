FROM node:24-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Prisma loads this value from its config during client generation; generation does not connect.
ENV DATABASE_URL_UNPOOLED=postgresql://build:build@127.0.0.1:5432/build

RUN npx prisma generate --config prisma7.config.ts
RUN npm run build

FROM build AS migration

ENV NODE_ENV=production
CMD ["npm", "run", "db:setup"]

FROM node:24-bookworm-slim AS production-dependencies

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

FROM node:24-bookworm-slim AS runtime

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist

USER node

EXPOSE 3000
CMD ["node", "dist/main.js"]
