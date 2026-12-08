# PRD — Squared² (Frontend)

## Propósito

SPA en React para llevar las finanzas personales desde el navegador: registrar ingresos y gastos, presupuestar el mes, controlar deudas y llevar planes de ahorro (también compartidos), todo en la moneda base que cada persona elige al registrarse. Consume el API REST del backend (`finanzas-personales`) con JWT. Es un proyecto personal de portafolio.

El dominio, los usuarios y las reglas de negocio son los del backend: [`../finanzas-personales/.claude/memory/prd.md`](../../../finanzas-personales/.claude/memory/prd.md) y [`../finanzas-personales/docs/modelo_datos.md`](../../../finanzas-personales/docs/modelo_datos.md). Este documento solo agrega lo propio del frontend.

## Usuarios

| Rol | Qué ve en el frontend |
|-----|-----------------------|
| `USER` | Inicio, cuentas, categorías, movimientos, recurrentes, presupuestos, deudas, planes de ahorro, reportes y su perfil. Permisos `FINANCE_READ`, `FINANCE_WRITE`, `SAVINGS_MANAGE`. |
| `ADMIN` | **Administración**: tipos de cuenta y las categorías globales (permiso `CATALOG_ADMIN`), más su perfil. No tiene `FINANCE_*` ni `SAVINGS_MANAGE`: no ve cuentas, movimientos, presupuestos, deudas, ahorro ni reportes (salvo que además tenga el rol `USER`). La gestión de usuarios, roles y permisos sigue en el MVC (`/mvc/admin/**`) y **no** se construye en React. |
| Anónimo | Login y registro. |

Cuentas semilla del backend en `dev` (contraseña `password123`):

| Correo | Para probar |
|--------|-------------|
| `admin@example.com` | ADMIN |
| `laura.perez@example.com`, `mateo.rios@example.com` | USER en COP (datos propios y de otro usuario, planes compartidos) |
| `camilo.inactivo@example.com` | Login rechazado (cuenta inactiva) |
| `sin.permisos@example.com` | Sesión válida sin permisos: tras el login va a `/profile` con el aviso «Tu cuenta aún no tiene permisos asignados.»; rutas de finanzas → `/forbidden`, API → 403 |

No hay cuenta semilla con la **moneda pendiente**: se crea asignando el rol `USER` en el MVC a una cuenta sin preferencias (por ejemplo, `admin@example.com`).

## Requisitos de calidad

| # | Requisito | Dónde se cumple |
|---|-----------|-----------------|
| 1 | Componentes reutilizables | `src/components/` |
| 2 | Páginas | `src/pages/` |
| 3 | Hooks (`useState`, `useEffect`, … y personalizados) | `src/hooks/` y páginas |
| 4 | Enrutamiento con `react-router` (no `react-router-dom`) | `src/router/router.jsx` |
| 5 | ESLint que restrinja malas prácticas | `eslint.config.js`, `npm run lint` con 0 warnings |
| 6 | Integración de servicios con Axios y gestión del JWT | `src/api/`, `src/services/`, `AuthProvider` |
| 7 | Protección de rutas por autenticación y por rol (wrapper) | `src/router/ProtectedRoute.jsx` |
| 8 | Diseño: estilos propios, paleta consistente, coherencia visual, todo botón con acción, feedback en hover/foco/deshabilitado/carga, navegación clara | `src/theme/theme.js`, MUI |

**Criterio de terminado:** la app funciona de extremo a extremo contra el backend real (JWT, roles, CORS, validaciones, errores del API y todos los endpoints). Nada de datos simulados.

**Fuera del alcance:** gestión de usuarios, roles y permisos (MVC); cambios al backend (si un feature los necesita, se abren en el SDD del backend); pruebas automatizadas del frontend (la verificación es lint + build + recorrido manual contra el backend).

**Decidido:** estado global solo con Context API (sesión y notificaciones), sin Redux ni Zustand. Justificación en [`architecture.md`](architecture.md#estado).

## Backlog de features (slugs SDD)

| Slug | Contenido | Responsable | Depende de |
|------|-----------|-------------|------------|
| `front-foundation` | `axiosClient` (interceptor de token), `utils/session`, `utils/authorities`, `utils/apiError`, `NotificationProvider`, `AppLayout` (menú filtrado por permisos, menú de usuario), `AuthLayout`, tema, `LoadingButton`, `ErrorAlert`, `EmptyState`, páginas 403/404. | A — Jhostin | — |
| `auth` | `AuthProvider` (login, logout, interceptor 401, vencimiento del token), `ProtectedRoute` (autenticación, rol y permiso), Login y Registro. | A — Jhostin | `front-foundation` |
| `ui-kit` | `DataTable` (con paginación del backend), `FormDialog`, `ConfirmDialog`, `useForm` (errores por campo de `ProblemDetail`), `useDebounce`. | B | — |
| `data-display` | `useFetch`, `utils/format` (dinero, fechas, «hoy» en Bogotá), `constants/domainCodes`, `PageHeader`, `StatCard`, `MoneyText`, `ChartCard`. | C | — |
| `profile` | Perfil propio: datos, moneda base y cambio de contraseña. | A — Jhostin | `auth`, `ui-kit` |
| `admin-catalogs` | CRUD ADMIN de tipos de cuenta. | A — Jhostin | `auth`, `ui-kit` |
| `accounts-categories` | Cuentas financieras (saldo por cuenta y consolidado) y categorías propias y globales. | B | `auth`, `ui-kit`, `data-display` |
| `transactions` | Movimientos (paginados y filtrables) y recurrentes (con confirmación). | B | `accounts-categories` |
| `budgets` | Presupuestos por mes: ejecución con alertas, sugerencias y confirmación. | B | `accounts-categories` |
| `debts` | Resumen de deudas, CRUD de deudas, saldo y abonos. | C | `auth`, `ui-kit`, `data-display` |
| `savings-plans` | Planes, progreso, participantes, invitaciones y aportes. | C | `accounts-categories` (cuentas para aportar) |
| `dashboard-reports` | Inicio (resumen del mes) y los cuatro reportes con gráficas. | C | `data-display` |
| `ui-polish` | Revisión visual transversal contra el requisito 8 y recorrido completo con USER, ADMIN y sin permisos. | Todos | todos los anteriores |
| `personal-edition` | Edición personal: registro con moneda base, montos en la moneda de la sesión, moneda pendiente y retiro de los catálogos que ya no se administran. | A — Jhostin | backend `personal-edition`, `ui-polish` |
| `brand-theme` | Identidad visual Squared²: paleta grafito y lima, fuente Outfit, tema claro/oscuro y barra superior sin recortes. | A — Jhostin | `personal-edition` |
| `list-patterns` | Filtros segmentados reutilizables y tarjetas en celular dentro de `DataTable` para todos los listados. | A — Jhostin | `brand-theme` |
| `deploy-render` | Frontend en Render Static Site (base por variable, reescritura a `index.html`) y aviso de arranque en frío del backend. | A — Jhostin | backend `prod-deploy` |

Cómo se repartió y se integra el trabajo: [`CONTRIBUTING.md`](../../CONTRIBUTING.md).
