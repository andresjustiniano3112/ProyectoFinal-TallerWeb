#!/usr/bin/env bash
set -euo pipefail

# Uso: DOMAIN=agua.tudominio.com CERTBOT_EMAIL=tu@correo.com ./infra/scripts/init-ssl.sh
if [ -z "${DOMAIN:-}" ] || [ -z "${CERTBOT_EMAIL:-}" ]; then
  echo "Error: define DOMAIN y CERTBOT_EMAIL antes de ejecutar."
  echo "Ejemplo: DOMAIN=agua.tudominio.com CERTBOT_EMAIL=admin@tudominio.com ./infra/scripts/init-ssl.sh"
  exit 1
fi

echo "==> 1. Levantando servicios en HTTP para validación ACME..."
docker compose -f docker-compose.prod.yml up -d proxy-inverso

echo "==> 2. Solicitando certificado SSL a Let's Encrypt para ${DOMAIN}..."
docker compose -f docker-compose.prod.yml run --rm certbot certonly \
  --webroot --webroot-path /var/www/certbot \
  --email "${CERTBOT_EMAIL}" --agree-tos --no-eff-email \
  -d "${DOMAIN}"

echo "==> 3. Generando configuración Nginx con HTTPS..."
export DOMAIN
envsubst '${DOMAIN}' < infra/nginx-proxy/ssl.conf.template > infra/nginx-proxy/active.conf

echo "==> 4. Recargando Proxy Inverso con SSL activo..."
docker compose -f docker-compose.prod.yml restart proxy-inverso
echo "Listo! Tu plataforma está disponible en https://${DOMAIN}"
