FROM node:alpine AS builder

WORKDIR /app

COPY package.json package-lock.json .

RUN --mount=type=cache,target=/root/.npm npm ci

COPY . .

RUN npm run build

FROM node:alpine AS runner

ENV NODE_ENV=production

WORKDIR /app

COPY --link --from=builder /app/dist ./dist

RUN --mount=type=cache,target=/root/.npm npm install http-server@^14.1.1 --omit=dev

USER node

EXPOSE 5173

CMD ["npx", "http-server", "dist", "-p", "5173", "-d", "false"]
