FROM node:22-alpine

RUN apk add --no-cache openssl

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/api/prisma apps/api/prisma

RUN npm ci
RUN npm run prisma:generate -w @dadacare/api

COPY apps/api apps/api

ENV NODE_ENV=development
EXPOSE 4000

CMD ["npm", "run", "dev", "-w", "@dadacare/api"]
