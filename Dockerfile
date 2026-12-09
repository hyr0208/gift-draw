# 1) 프론트 빌드
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2) 실행 (socket 서버 + 빌드된 프론트)
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3008
COPY package*.json ./
RUN npm ci --omit=dev
COPY server ./server
COPY src/shared ./src/shared
COPY --from=build /app/dist ./dist
EXPOSE 3008
CMD ["npx", "tsx", "server/index.ts"]
