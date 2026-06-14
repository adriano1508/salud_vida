FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY apps ./apps
COPY services ./services
COPY shared ./shared
COPY scripts ./scripts
COPY data ./data
COPY frontend-angular/dist ./frontend-angular/dist
COPY frontend ./frontend

EXPOSE 3000 4001 4002 4003

CMD ["node", "scripts/start-all.js"]
