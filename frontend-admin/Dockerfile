# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 2: Serve via Nginx under /admin
FROM nginx:1.27-alpine AS runner
COPY --from=builder /app/dist /usr/share/nginx/html/admin

RUN printf 'server {\n\
  listen 80;\n\
  server_name _;\n\
  root /usr/share/nginx/html;\n\
  location = /admin {\n\
    return 301 /admin/;\n\
  }\n\
  location /admin/ {\n\
    try_files $uri $uri/ /admin/index.html;\n\
  }\n\
  location / {\n\
    try_files $uri $uri/ /admin/index.html;\n\
  }\n\
}\n' > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
