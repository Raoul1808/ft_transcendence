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

RUN --mount=type=cache,target=/root/.npm npm install serve@^14.2.8 --omit=dev

COPY .serve.json .serve.json

USER node

EXPOSE 5173

CMD ["npx", "serve", "-s", "dist", "--config", "../.serve.json", "-l", "5173"]
