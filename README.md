# BizView Analytics

> Plataforma de Business Intelligence para PYMEs de e-commerce en República Dominicana.

![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?logo=prisma)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwind-css)
![License](https://img.shields.io/badge/license-MIT-green)

Dashboard analítico full-stack que permite a pequeños y medianos negocios de comercio electrónico visualizar sus KPIs, tendencias de venta, productos más vendidos y distribución por categoría en una interfaz moderna, rápida y responsive.

---

## Tabla de contenidos

- [Características](#características)
- [Stack tecnológico](#stack-tecnológico)
- [Capturas de pantalla](#capturas-de-pantalla)
- [Requisitos previos](#requisitos-previos)
- [Instalación](#instalación)
- [Variables de entorno](#variables-de-entorno)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Scripts disponibles](#scripts-disponibles)
- [Endpoints de la API](#endpoints-de-la-api)
- [Despliegue en Vercel](#despliegue-en-vercel)
- [Decisiones de arquitectura](#decisiones-de-arquitectura)
- [Contribuir](#contribuir)
- [Licencia](#licencia)

---

## Características

- 📊 **Dashboard principal** con KPIs en tiempo real (ventas totales, clientes, ticket promedio, productos vendidos).
- 📈 **Gráficos interactivos** construidos con Recharts:
  - Línea de ventas mensuales (últimos 12 meses).
  - Barras horizontales con el top 10 de productos más vendidos.
  - Pie chart con distribución por categoría.
  - Área acumulada de tendencia.
- 👥 **Gestión visual de clientes** con listado paginado, métricas por ciudad y gasto total.
- 📦 **Catálogo de productos** con control de stock, categorías y análisis de ventas por unidad.
- 🧾 **Listado de ventas** con detalle de productos y ticket promedio.
- 🌐 **API REST** completa para integraciones externas.
- 🎨 **Diseño moderno** con paleta institucional (azul `#003366` + acento naranja `#FF8C00`).
- 📱 **Layout responsive** con sidebar fijo y encabezado sticky.
- 🇩🇴 **Datos de demostración realistas** con nombres y ciudades dominicanas.

---

## Stack tecnológico

| Capa            | Tecnología                                            |
| --------------- | ----------------------------------------------------- |
| Framework       | Next.js 14.2 (App Router) + TypeScript 5.7           |
| UI              | React 18, Tailwind CSS 3.4, lucide-react              |
| Gráficos        | Recharts 2.13                                         |
| ORM             | Prisma 5.22                                           |
| Base de datos   | SQLite (archivo local `prisma/dev.db`)                |
| Datos demo      | @faker-js/faker 9.3 (locale español)                  |
| Utilidades      | clsx, tailwind-merge, date-fns                        |
| Despliegue      | Vercel                                                |

---

## Capturas de pantalla

> Agrega tus capturas en `docs/screenshots/` y reemplaza las rutas siguientes.

| Dashboard principal                                          | Módulo de clientes                                          |
| ------------------------------------------------------------ | ----------------------------------------------------------- |
| ![Dashboard](docs/screenshots/dashboard.png)                 | ![Clientes](docs/screenshots/clientes.png)                  |

| Catálogo de productos                                        | Listado de ventas                                           |
| ------------------------------------------------------------ | ----------------------------------------------------------- |
| ![Productos](docs/screenshots/productos.png)                 | ![Ventas](docs/screenshots/ventas.png)                       |

---

## Requisitos previos

- **Node.js 20+** y **npm 10+** (también funciona con `pnpm` o `yarn`).
- Git (opcional, para clonar el repositorio).
- Windows, macOS o Linux.

---

## Instalación

```bash
# 1. Clonar el repositorio
git clone <url-del-repo>
cd bizview-analytics

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env

# 4. Crear el esquema de base de datos y cargar datos de demostración
npm run setup

# 5. Levantar el servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

El comando `npm run setup` ejecuta `prisma db push` (crea el esquema en SQLite) y `tsx prisma/seed.ts` (carga 80 clientes, 40 productos y 600 ventas con datos realistas dominicanos).

---

## Variables de entorno

Crea un archivo `.env` en la raíz basándote en `.env.example`:

```env
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_APP_NAME="BizView Analytics"
```

Para producción en Vercel con bases de datos serverless, reemplaza `DATABASE_URL` por la URL de tu proveedor (Postgres, Neon, Supabase, etc.) y adapta el `provider` en `prisma/schema.prisma`.

---

## Estructura del proyecto

```
bizview-analytics/
├── prisma/
│   ├── schema.prisma           # 4 modelos: Cliente, Producto, Venta, DetalleVenta
│   └── seed.ts                 # Datos de demostración con @faker-js/faker
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Layout raíz con sidebar + fuentes
│   │   ├── page.tsx            # Dashboard principal (server component)
│   │   ├── globals.css         # Estilos globales de Tailwind
│   │   ├── clientes/page.tsx   # Listado de clientes con métricas
│   │   ├── productos/page.tsx  # Catálogo con análisis de ventas
│   │   ├── ventas/page.tsx     # Historial de transacciones
│   │   └── api/metrics/
│   │       ├── summary/route.ts
│   │       ├── ventas-por-mes/route.ts
│   │       ├── top-productos/route.ts
│   │       ├── por-categoria/route.ts
│   │       └── recientes/route.ts
│   ├── components/
│   │   ├── ui/                 # Primitivas estilo shadcn (Card, Button, Badge)
│   │   ├── charts/             # Componentes de gráficos (todos client components)
│   │   └── layout/             # Sidebar y Header
│   └── lib/
│       ├── db.ts               # Singleton de PrismaClient
│       ├── utils.ts            # cn() para combinar clases
│       └── format.ts           # Formateadores de moneda y números (DOP)
├── docs/screenshots/           # Capturas para el README
├── package.json
├── tsconfig.json
├── next.config.mjs
├── tailwind.config.ts
├── postcss.config.mjs
├── .env.example
└── README.md
```

---

## Scripts disponibles

| Script              | Descripción                                                  |
| ------------------- | ------------------------------------------------------------ |
| `npm run dev`       | Inicia el servidor de desarrollo en `http://localhost:3000`. |
| `npm run build`     | Genera el build de producción.                               |
| `npm run start`     | Sirve el build de producción.                                |
| `npm run lint`      | Ejecuta ESLint con la configuración de Next.js.              |
| `npm run db:push`   | Sincroniza el esquema Prisma con la base de datos SQLite.    |
| `npm run db:seed`   | Puebla la base de datos con datos de demostración.           |
| `npm run db:studio` | Abre Prisma Studio en `http://localhost:5555`.               |
| `npm run db:reset`  | Borra y recrea la base de datos + seed.                      |
| `npm run setup`     | Atajo: `db:push` + `db:seed`.                                |

---

## Endpoints de la API

Todos los endpoints devuelven JSON y leen directamente desde SQLite mediante Prisma.

### `GET /api/metrics/summary`

Devuelve los KPIs principales del negocio.

```json
{
  "totalVentas": 4521890.50,
  "numeroVentas": 600,
  "numeroClientes": 80,
  "ticketPromedio": 7536.48,
  "productosVendidos": 1450,
  "totalProductos": 40,
  "ingresosTotales": 4521890.50
}
```

### `GET /api/metrics/ventas-por-mes`

Devuelve las ventas agrupadas por mes para los últimos 12 meses.

```json
[
  { "mes": "2024-08", "total": 312450.25 },
  { "mes": "2024-09", "total": 401200.00 }
]
```

### `GET /api/metrics/top-productos`

Top 10 productos por unidades vendidas.

```json
[
  {
    "nombre": "Laptop HP Pavilion",
    "categoria": "Electrónica",
    "cantidad": 145,
    "ingresos": 3625000.00
  }
]
```

### `GET /api/metrics/por-categoria`

Distribución de ingresos por categoría.

```json
[
  { "categoria": "Electrónica", "total": 1850000.00 },
  { "categoria": "Ropa", "total": 920000.00 }
]
```

### `GET /api/metrics/recientes`

Últimas 20 ventas con detalle del cliente y los productos vendidos.

```json
[
  {
    "id": 600,
    "cliente": "María Rodríguez",
    "email": "maria@example.com",
    "ciudad": "Santo Domingo",
    "fecha": "2024-07-03T18:42:00.000Z",
    "total": 15420.00,
    "unidades": 3,
    "productos": [
      { "nombre": "iPhone 15 Pro", "cantidad": 1, "subtotal": 12000.00 }
    ]
  }
]
```

---

## Despliegue en Vercel

### Opción 1 — Despliegue directo

1. Sube el repositorio a GitHub.
2. Entra a [vercel.com/new](https://vercel.com/new) e importa el repositorio.
3. Vercel detecta Next.js automáticamente. No necesitas cambiar el comando de build.
4. En **Environment Variables** agrega:
   - `DATABASE_URL` con la URL de tu base de datos (recomendado: [Neon](https://neon.tech) o [Supabase](https://supabase.com) con Postgres).
5. Si migras a Postgres, ejecuta:
   ```bash
   npm install --save-dev @types/pg
   # Edita prisma/schema.prisma: provider = "postgresql"
   npx prisma migrate deploy
   npm run db:seed
   ```
6. Click en **Deploy**.

### Opción 2 — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

> ⚠️ **Importante**: SQLite usa el filesystem local, que en Vercel es **efímero**. Para producción real usa una base de datos gestionada (Postgres, MySQL, PlanetScale, Turso, etc.).

---

## Decisiones de arquitectura

- **App Router de Next.js 14** con Server Components para las páginas (carga rápida, SEO, datos directos desde Prisma) y Client Components solo para los gráficos (`'use client'` en todos los componentes de Recharts para evitar problemas de hidratación).
- **API REST separada** que reutiliza la misma capa de datos. Útil para integraciones externas, mobile apps o Webhooks.
- **Componentes UI propios** estilo shadcn (sin CLI) para mantener el bundle pequeño y la curva de aprendizaje baja. La carpeta `src/components/ui/` es el único punto a extender.
- **Prisma + SQLite** para desarrollo zero-config. Migrar a Postgres en producción solo requiere cambiar el `provider` en `schema.prisma`.
- **Singleton de PrismaClient** en `src/lib/db.ts` para evitar múltiples instancias en desarrollo (HMR de Next.js).
- **Formato localizado** con `Intl.NumberFormat('es-DO')` para moneda en pesos dominicanos (DOP, prefijo `RD$`).
- **Datos de seed ponderados**: 60% de las ventas caen en los últimos 90 días para que las tendencias se vean realistas.

---

## Contribuir

1. Haz fork del proyecto.
2. Crea una rama con tu feature: `git checkout -b feat/nueva-funcionalidad`.
3. Realiza commits descriptivos siguiendo [Conventional Commits](https://www.conventionalcommits.org/).
4. Abre un Pull Request explicando el cambio.

---

## Licencia

Este proyecto está bajo la licencia **MIT**. Úsalo, modifícalo y distribúyelo libremente citando la fuente original.

---

> Proyecto desarrollado como trabajo final de Seminario — UAPA, julio 2026.
> Demuestra el uso de Next.js 14, Prisma, Recharts y arquitectura limpia en un dashboard real de Business Intelligence.