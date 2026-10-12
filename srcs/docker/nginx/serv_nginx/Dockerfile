FROM node:22-bookworm-slim AS build

WORKDIR /app

RUN npm install -g npm@11.6.2

COPY frontend/website/package*.json ./

RUN npm ci

COPY frontend/website/ .


RUN npm run build


FROM nginx:stable-alpine

ARG DOMAIN_NAME

RUN mkdir -p /etc/nginx/ssl 

COPY docker/nginx/serv_nginx/nginx.conf /etc/nginx/nginx.conf

RUN sed -i "s/localhost/${DOMAIN_NAME} www.${DOMAIN_NAME}/g" /etc/nginx/nginx.conf

COPY --from=build /app/dist /etc/nginx/dist
