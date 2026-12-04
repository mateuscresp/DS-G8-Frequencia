FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_APP_MODE=demo
ARG VITE_API_URL
ARG VITE_KEYCLOAK_JSON
ARG VITE_ROLE_ADMIN=p07-admin
ARG VITE_ROLE_PROFESSOR=p07-professor
ARG VITE_ROLE_ALUNO=p07-student
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/templates/default.conf.template
ENV PORT=80
EXPOSE 80
