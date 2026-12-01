# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 2: Serve via Nginx with dynamic INSTANCE_NAME marker for Load Balancer demo
FROM nginx:1.27-alpine AS runner
ENV INSTANCE_NAME=PUBLICO-A

COPY --from=builder /app/dist /usr/share/nginx/html

RUN printf '#!/bin/sh\n\
set -e\n\
echo "{\\"instance\\": \\"${INSTANCE_NAME}\\"}" > /usr/share/nginx/html/instance.json\n\
cat <<EOF > /etc/nginx/conf.d/default.conf\n\
server {\n\
  listen 80;\n\
  server_name _;\n\
  root /usr/share/nginx/html;\n\
  index index.html;\n\
  add_header X-Public-Instance "${INSTANCE_NAME}" always;\n\
  location / {\n\
    try_files \$uri \$uri/ /index.html;\n\
  }\n\
}\n\
EOF\n' > /docker-entrypoint.d/40-instance-id.sh && chmod +x /docker-entrypoint.d/40-instance-id.sh

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
