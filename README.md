# Task Manager Calendar

Aplicacion full stack para administrar tareas en un calendario mensual. Permite crear tareas por dia, editarlas, eliminarlas, marcarlas como pendientes o completadas y filtrarlas por estado.

## Que hace el proyecto

Este proyecto funciona como un organizador de tareas con vista de calendario. En la pantalla principal se muestra el mes actual, los dias con tareas tienen indicadores visuales y al seleccionar un dia se pueden ver, crear o modificar sus tareas.

La informacion se guarda en MongoDB, por lo que las tareas se mantienen aunque se cierre la aplicacion.

## Tecnologias usadas

- React 19 con TypeScript para el frontend.
- Vite para levantar y compilar el cliente.
- Node.js con Express para el backend.
- MongoDB con Mongoose para guardar las tareas.
- pnpm workspaces para manejar cliente y servidor desde un solo proyecto.

## Funcionalidades

- Crear tareas con titulo, descripcion y fecha.
- Ver tareas dentro de un calendario mensual.
- Cambiar de mes con controles de navegacion.
- Seleccionar un dia y ver sus tareas.
- Editar titulo, descripcion y fecha de una tarea.
- Eliminar tareas.
- Marcar tareas como pendientes o completadas.
- Filtrar por todas, pendientes o completadas.
- Consultar el estado del backend con `/api/health`.

## Estructura del proyecto

```text
.
├── client/          # Frontend React + Vite
│   └── src/
├── server/          # Backend Express + MongoDB
│   └── src/
├── package.json     # Scripts generales del workspace
└── pnpm-workspace.yaml
```

## Requisitos

Antes de ejecutar el proyecto necesitas tener instalado:

- Node.js 20 o superior.
- pnpm.
- MongoDB local o una base de datos en MongoDB Atlas.

Si no tienes pnpm instalado, puedes instalarlo con:

```bash
npm install -g pnpm
```

## Como hacerlo funcionar

1. Instala las dependencias:

```bash
pnpm install
```

2. Crea el archivo `server/.env` con estas variables:

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/task_manager_calendar
CLIENT_ORIGIN=http://localhost:5173
```

Si usas MongoDB Atlas, reemplaza `MONGODB_URI` por tu URL de conexion.

3. Levanta el proyecto en modo desarrollo:

```bash
pnpm dev
```

4. Abre la aplicacion en el navegador:

```text
http://localhost:5173
```

El backend queda disponible en:

```text
http://localhost:4000
```

## Scripts disponibles

Desde la raiz del proyecto puedes usar:

```bash
pnpm dev
```

Levanta frontend y backend al mismo tiempo.

```bash
pnpm build
```

Compila el servidor y el cliente para produccion.

```bash
pnpm start
```

Ejecuta el backend compilado desde `server/dist`.

Tambien puedes ejecutar scripts por separado:

```bash
pnpm --filter client dev
pnpm --filter server dev
```

## Endpoints principales

El servidor expone una API REST bajo `/api`.

| Metodo | Ruta | Descripcion |
| --- | --- | --- |
| GET | `/api/health` | Verifica que el backend este funcionando. |
| GET | `/api/tasks` | Lista tareas. Permite filtros por `month`, `date` y `status`. |
| POST | `/api/tasks` | Crea una nueva tarea. |
| PUT | `/api/tasks/:id` | Edita una tarea existente. |
| PATCH | `/api/tasks/:id/toggle` | Cambia una tarea entre pendiente y completada. |
| DELETE | `/api/tasks/:id` | Elimina una tarea. |

## Variables de entorno

| Variable | Descripcion | Ejemplo |
| --- | --- | --- |
| `PORT` | Puerto donde corre el servidor. | `4000` |
| `MONGODB_URI` | URL de conexion a MongoDB. | `mongodb://127.0.0.1:27017/task_manager_calendar` |
| `CLIENT_ORIGIN` | URL permitida para CORS desde el frontend. | `http://localhost:5173` |

## Como funciona internamente

El frontend consulta la API del backend usando `fetch`. Cuando se cambia de mes o se aplica un filtro, React solicita las tareas correspondientes al servidor. El backend recibe esas peticiones, valida los datos y usa Mongoose para leer o escribir en MongoDB.

Cada tarea tiene:

- `title`: titulo de la tarea.
- `description`: descripcion opcional.
- `date`: fecha en formato `YYYY-MM-DD`.
- `status`: `pending` o `completed`.
- `createdAt` y `updatedAt`: fechas automaticas de creacion y actualizacion.

## Autor

Proyecto desarrollado por [maxulck](https://github.com/maxulck).
