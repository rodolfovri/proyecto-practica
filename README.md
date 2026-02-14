# Proyecto Practica

Aplicación web full-stack construida con backend Laravel y frontend Angular, contenerizados con Docker.

## Stack Tecnológico

**Backend:**
- Laravel 12
- PHP 8.2
- JWT Authentication (php-open-source-saver/jwt-auth)
- MySQL 8.0
- Eloquent ORM
- Soft Deletes

**Frontend:**
- Angular 21
- Node.js 20
- Angular Material
- Tailwind CSS
- TypeScript
- Reactive Forms

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:
- [Docker](https://www.docker.com/get-started) (versión 20.10 o superior)
- [Docker Compose](https://docs.docker.com/compose/install/) (versión 1.29 o superior)

## Instalación

### 1. Clonar el Repositorio

```bash
git clone <repository-url>
cd proyecto-practica
```

### 2. Configuración del Backend

Crear el archivo `.env` en el directorio backend:

```bash
cd backend
cp .env.example .env
```

Editar el archivo `.env` con la siguiente configuración de base de datos:

```env
DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=practicadb
DB_USERNAME=root
DB_PASSWORD=root
```

### 3. Iniciar la Aplicación

Desde el directorio raíz, ejecutar:

```bash
docker-compose up -d --build
```

Este comando:
- Construye e inicia todos los contenedores (MySQL, backend Laravel, frontend Angular)
- Instala las dependencias
- Ejecuta las migraciones de base de datos
- Inicia los servidores de desarrollo

### 4. Acceder a la Aplicación

Una vez que los contenedores estén en ejecución:

- **Frontend:** [http://localhost:4200](http://localhost:4200)
- **API Backend:** [http://localhost:8000](http://localhost:8000)
- **MySQL:** localhost:3306

## Desarrollo

### Ver Logs de los Contenedores

```bash
# Todos los contenedores
docker-compose logs -f

# Servicio específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mysql
```

### Detener la Aplicación

```bash
docker-compose down
```

### Reiniciar Servicios

```bash
docker-compose restart
```

## Gestión de Base de Datos

### Acceder a MySQL

```bash
docker exec -it practicadb mysql -uroot -proot practicadb
```

### Respaldar Base de Datos

```bash
docker exec practicadb mysqldump -uroot -proot practicadb > backup.sql
```

### Restaurar Base de Datos

```bash
docker exec -i practicadb mysql -uroot -proot practicadb < backup.sql
```

## Solución de Problemas

### Los contenedores no inician

```bash
docker-compose down -v
docker-compose up -d --build
```

### Problemas de conexión a la base de datos

Asegúrate de que el contenedor backend espere a que MySQL esté listo. El docker-compose.yml incluye un retraso de 10 segundos, pero puede ser necesario aumentarlo si persisten los problemas.

### Puerto ya en uso

Si los puertos 3306, 4200 o 8000 ya están en uso, modifica el mapeo de puertos en `docker-compose.yml`:

```yaml
ports:
  - "NUEVO_PUERTO:PUERTO_CONTENEDOR"
```

## Documentación de la API

La API sigue las convenciones RESTful. La autenticación se maneja mediante tokens JWT.