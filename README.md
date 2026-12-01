# Sistema de Control de Calidad de Agua (`ProyectoAgua`)

Plataforma centralizada para gestionar, supervisar y difundir el proceso de muestreo y análisis de calidad de agua en departamentos, municipios y comunidades, garantizando trazabilidad técnica, geolocalización y publicación ciudadana.

---

## Arquitectura del Sistema

* **Proxy Inverso (`proxy-inverso` — Nginx):** punto único de entrada HTTP/HTTPS (SSL Let's Encrypt), enrutando `/`, `/admin`, `/api` y `/files`.
* **Balanceador de Carga (`balanceador-carga` — Nginx):** balanceo round-robin entre dos instancias del portal público (`frontend-publico-a` y `frontend-publico-b`).
* **Frontend Público (`frontend-publico` — React + Vite + Tailwind + Leaflet + Recharts):** portal de acceso libre y solo lectura para concientización ciudadana, galería de cuerpos de agua, mapa interactivo, artículos informativos e historial técnico.
* **Frontend Administrativo (`frontend-admin` — React + Vite + Tailwind + Leaflet + Recharts):** panel autenticado con control de acceso por rol (**Administrativo** y **Técnico**).
* **Microservicio `backend-administrativo` (NestJS + TypeScript + Prisma + PostgreSQL):** lógica de negocio, JWT/RBAC, usuarios (baja lógica), localidades, cuerpos de agua, salidas de campo (con regla de bloqueo), muestreos (turbidez, caudal $Q = A \times V$, pH, oxígeno disuelto, temperatura), revisión/publicación con artículos y reportes por comunidad.
* **Microservicio `servicio-archivos` (NestJS + TypeScript + Multer):** carga, validación de MIME/tamaño, almacenamiento persistente en volumen y streaming de imágenes/videos (con soporte HTTP Range).

---

## Ejecución Rápida con Docker Compose (Local)

```bash
docker compose up --build
```

Una vez levantados los contenedores:
* **Portal Público (balanceado entre A y B):** `http://localhost/`
* **Panel Administrativo / Técnicos:** `http://localhost/admin`
* **Swagger Backend Administrativo:** `http://localhost/api/docs`
* **Swagger Servicio de Archivos:** `http://localhost/files/docs`

### Credenciales iniciales (cargadas automáticamente por el Seed)
* **Administrativo:** `admin@agua.bo` / `Admin123*`
* **Técnico 1:** `carlos.tecnico@agua.bo` / `Tecnico123*`
* **Técnico 2:** `maria.tecnico@agua.bo` / `Tecnico123*`

### Verificar el Balanceador de Carga (A y B)
Recarga `http://localhost/` o ejecuta:
```bash
curl -I http://localhost/
```
Verás alternar la cabecera `X-Public-Instance: Frontend_PUBLICO-A` y `Frontend_PUBLICO-B` (también visible en el pie de página del portal público).

---

## Ejecución de Tests Unitarios (Backend)

```bash
# Microservicio de archivos (13 tests)
cd servicio-archivos && npm test

# Backend administrativo (24 tests)
cd backend-administrativo && npm test
```

---

## Despliegue en Producción (VM + Dominio + SSL + CI/CD)

### 1. Preparar la Máquina Virtual (VM)
1. Instalar Docker y Docker Compose en la VM.
2. Apuntar un registro DNS tipo `A` de tu dominio (ej. `agua.tudominio.com`) a la IP pública de la VM.
3. Crear el directorio `/opt/proyecto-agua` y colocar tu archivo `.env` real (basado en `.env.example`, completando `DOMAIN`, `CERTBOT_EMAIL`, `GHCR_OWNER`, contraseñas y `JWT_SECRET`).

### 2. Activar SSL con Let's Encrypt (Certbot)
```bash
cd /opt/proyecto-agua
DOMAIN=agua.tudominio.com CERTBOT_EMAIL=tu@correo.com bash infra/scripts/init-ssl.sh
```
Luego agrega `NGINX_PROXY_CONF=active.conf` en tu `.env` de la VM para que Nginx arranque siempre con HTTPS.

### 3. Configurar el Self-Hosted Runner de GitHub Actions
1. En tu repositorio de GitHub ve a **Settings → Actions → Runners → New self-hosted runner** (Linux) y ejecuta los comandos en tu VM (instalándolo como servicio con `sudo ./svc.sh install && sudo ./svc.sh start`).
2. Para activar el despliegue automático (**CD a previo aviso**), ve a **Settings → Secrets and variables → Actions → Variables** y crea:
   * `ENABLE_CD` = `true`
   * `DEPLOY_DIR` = `/opt/proyecto-agua`
3. Cada `git push` a `main` correrá los tests unitarios en `ubuntu-latest`, construirá y subirá las imágenes a **GHCR**, y el runner de tu VM ejecutará `docker compose pull && docker compose up -d` automáticamente sin borrar los volúmenes `pg_data` ni `media_uploads`.
