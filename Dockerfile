# Alternativa a Azure Static Web Apps: imagen con nginx (SPA). Los valores de environment.ts se compilan dentro de la imagen.
FROM node:22-alpine AS build
WORKDIR /app
RUN npm install -g npm@11.19.1 --silent
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend-barriodigital/browser /usr/share/nginx/html
EXPOSE 80
