FROM node:24-alpine AS base

# O Prisma escolhe a engine pela versão do `openssl`; sem o binário, a
# node:alpine cai no fallback 1.1.x, cuja libssl não existe na imagem.
RUN apk add --no-cache openssl

# ---- Development ----
FROM base AS development

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 3000

# ---- Build ----
FROM base AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx prisma generate --schema prisma/schema.prisma
RUN npm run build

# ---- Production ----
FROM base AS production

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma
# O CLI do Prisma é necessário para aplicar migrations antes de iniciar a API.
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

EXPOSE 3000

CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node dist/main"]
