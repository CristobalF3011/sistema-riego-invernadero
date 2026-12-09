# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

---

## Módulos Usuarios, Zonas y Monitoreo

| Módulo | Página | API | Acceso |
|---|---|---|---|
| Monitoreo | `/` | `GET /api/monitoreo` | Todos |
| Zonas | `/zonas` | `GET/POST /api/zonas`, `PUT/DELETE /api/zonas/:id`, `POST /api/zonas/:id/cultivos`, `DELETE /api/zonas/:id/cultivos/:idZonaCultivo` | Ver: todos · Editar: Admin |
| Usuarios | `/usuarios` | `GET/POST /api/usuarios`, `PUT /api/usuarios/:id`, `PATCH /api/usuarios/:id/estado` | Solo Admin |
| Lecturas (sensores) | – | `POST /api/lecturas` | Dispositivos (clave opcional `NUXT_DEVICE_API_KEY`) |

- Los significados de los números guardados como TINYINT (rol, prioridad, estado de sensor/válvula) están en `shared/utils/catalogos.ts`.
- Los usuarios no se borran: se **desactivan** (quedan en el historial de riegos/alertas y no pueden iniciar sesión).

### Probar el monitoreo sin sensores reales
1. Ejecutar `prisma/datos-prueba-monitoreo.sql` en phpMyAdmin (crea zonas, cultivos, sensores y válvulas de prueba).
2. Con `npm run dev` corriendo, en otra terminal: `npm run simular -- 1 2 3` (usar los IDs de sensores que muestra el SQL).
