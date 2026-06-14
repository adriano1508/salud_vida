FROM node:22-alpine AS angular-build

WORKDIR /build/frontend-angular

COPY frontend-angular/package*.json ./
RUN npm ci

COPY frontend-angular ./
RUN npm run build

FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
COPY apps ./apps
COPY services ./services
COPY shared ./shared
COPY scripts ./scripts
COPY data ./data
COPY --from=angular-build /build/frontend-angular/dist ./frontend-angular/dist
COPY frontend ./frontend

EXPOSE 3000 4001 4002 4003

CMD ["node", "scripts/start-all.js"]
