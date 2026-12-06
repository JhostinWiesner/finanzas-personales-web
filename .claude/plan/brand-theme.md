# Plan: Identidad visual y tema claro/oscuro (brand-theme)

| Campo | Valor |
|-------|-------|
| Slug | `brand-theme` |
| Spec | [`specs/brand-theme.md`](../specs/brand-theme.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-brand-theme` |
| Estado | Implementado |
| Última actualización | 2026-12-05 |

## 1. Resumen y trazabilidad

El tema pasa a `createTheme({ cssVariables, colorSchemes })` con dos esquemas, Outfit autoalojada y una paleta nueva. Todo componente sigue leyendo tokens por nombre (`'success.main'`), que MUI resuelve a variables CSS según el modo. Lo que lee el tema en JavaScript (gráficas y el override de `ListItemButton`) pasa a `theme.vars.*`. La marca vive en dos componentes nuevos (`BrandLogo`, `ThemeToggle`) y la barra se rehace con avatar. No toca páginas, rutas ni servicios.

| HU | Pieza | Componentes / archivos | Endpoints |
|----|-------|------------------------|-----------|
| HU-01 (CA-01 a CA-04) | Marca | `BrandLogo` (nuevo), `AuthBrand`, `AppLayout`, `index.html`, `public/favicon.svg`, README, `AGENTS.md`, `.claude/memory` | — |
| HU-02 (CA-05 a CA-10) | Paleta y fuente | `theme/theme.js`, `main.jsx`, `package.json`, las tres gráficas de `pages/reports/components/` | — |
| HU-03 (CA-11 a CA-15) | Modo claro/oscuro | `theme/theme.js`, `hooks/useThemeMode.js` (nuevo), `ThemeToggle` (nuevo), `index.html`, `AuthLayout` | — |
| HU-04 (CA-16 a CA-20) | Barra superior | `AppLayout`, `UserMenu`, `utils/person.js` (nuevo) | — |

## 2. Rutas y navegación

Sin cambios: no hay rutas ni ítems de menú nuevos (`router.jsx` y `navItems.js` no se tocan).

## 3. Endpoints consumidos

Ninguno. Los datos de la barra salen del JWT (`user.name`, `user.sub`), como hoy.

## 4. Servicios

Ninguno.

## 5. Hooks

| Hook | Nuevo / existente | Firma | Uso |
|------|-------------------|-------|-----|
| `useAuth` | existente | `{ user, logout, isAuthenticated }` | barra y menú |
| `useThemeMode` | **nuevo** `hooks/useThemeMode.js` | `useThemeMode()` → `{ ready, isDark, toggle }` | `ThemeToggle` y el ítem del `UserMenu` (dos sitios, por eso un hook). Envuelve `useColorScheme()` de MUI: `isDark = (mode === 'system' ? systemMode : mode) === 'dark'`; `toggle` guarda el modo opuesto explícito con `setMode`; `ready` es `false` mientras `mode` es `undefined` (antes de hidratar) |

Utilidad nueva `utils/person.js` (funciones puras, sin hook): `getInitials(name)` y `getFirstName(name)`.

| Función | Regla |
|---------|-------|
| `getInitials(name)` | primera letra, en mayúscula, de las dos primeras palabras; una palabra → una letra; vacío, `null` o solo espacios → `''` (el avatar muestra `PersonIcon`) |
| `getFirstName(name)` | primera palabra, o `''` |

## 6. Componentes

**Reutilizables usados**

| Componente | Props que se pasan |
|------------|--------------------|
| MUI `Avatar`, `Tooltip`, `Divider`, `SvgIcon`, `IconButton`, `MenuItem` | según §11 |

**Nuevos**

| Componente | Ubicación | Props | Por qué no basta uno existente |
|------------|-----------|-------|-------------------------------|
| `BrandLogo` | `components/BrandLogo.jsx` | `size` (`'medium'` por defecto, `'large'`) | La marca se usa en la barra y en `AuthBrand` (dos sitios). Ícono propio en SVG (`SvgIcon`: cuadrado redondeado con un cuadrado menor en lima, no un ícono de MUI) + «Squared» + `<sup>²</sup>` en `brand.lime`. El contenedor lleva `role="img"` y `aria-label="Squared²"`; ícono y texto, `aria-hidden`. El texto hereda el color del contenedor (`color: inherit`) |
| `ThemeToggle` | `components/ThemeToggle.jsx` | `edge` (opcional), `sx` (opcional) | `IconButton` con `LightModeIcon` / `DarkModeIcon` y `aria-label` «Cambiar a tema oscuro» / «Cambiar a tema claro» (CA-12). No renderiza nada si `!ready`. Usa `useThemeMode` y `color="inherit"` |

**Modificados**

| Componente | Cambio |
|------------|--------|
| `layouts/AppLayout.jsx` | Barra de §11 (menú, logo, tema, usuario). Pasa `name`, `email={user?.sub}` a `UserMenu` |
| `layouts/UserMenu.jsx` | Disparador = `Avatar` + primer nombre (desde `sm`) con `Tooltip` del nombre completo; encabezado del menú; ítem de tema solo `xs`. Props: `name`, `email`, `onProfile`, `onLogout` |
| `layouts/AuthBrand.jsx` | Usa `BrandLogo` en las dos variantes; el panel agrega el lema «Tus cuentas, cuadradas.» y conserva los 4 puntos |
| `layouts/AuthLayout.jsx` | Fondo del panel `brand.ink` (plano, sin degradado de `primary`); `ThemeToggle` fijo arriba a la derecha del lado del formulario, visible en todos los anchos |
| `pages/reports/components/*Chart.jsx` | Colores de `theme.vars.palette.*`; la dona usa `palette.chart` (ver §7) |

## 7. Estado y flujo de datos

Sin datos del API. Estado local solo en `UserMenu` (`anchorEl`, existente).

**Tema (`theme/theme.js`)**

- `createTheme({ cssVariables: { colorSchemeSelector: 'class' }, defaultColorScheme: 'light', colorSchemes: { light: { palette }, dark: { palette } }, typography, shape, components })`. El modo `system` es el comportamiento de `ThemeProvider` (`defaultMode="system"`, valor por omisión); MUI guarda la elección en `localStorage['mui-mode']` (CA-13).
- Paletas según CA-06 y CA-07, más el token propio `brand` en ambos esquemas: `{ ink: '#1F2937', lime: '#84CC16', contrastText: '#FFFFFF' }`. Existe porque la barra y el panel del login deben mantener grafito + lima en los dos modos, mientras `primary` pasa a lima en oscuro (§13, D-01).
- Pareja `primary`/`secondary` invertida por modo: en claro, `primary` grafito y `secondary` lima (texto `#1A2E05`); en oscuro, `primary` lima y `secondary` gris claro `#E5E7EB` con texto oscuro (`#111317`). En cada modo uno es el principal y el otro su contraparte; nunca dos limas. Valores finales tras medir el contraste.
- Token propio `chart` en ambos esquemas: ocho colores categóricos (`chart.1` … `chart.8`, objeto y no arreglo, para que MUI genere `--mui-palette-chart-1`…), distinguibles entre sí y **sin verde, rojo ni ámbar** (esos son de significado, RN-04/CA-09). Propuesta inicial, a validar en §12 paso 1 (≥ 3:1 contra `background.paper` por ser gráfico, y entre vecinos): claro `#2563EB`, `#7C3AED`, `#0E7490`, `#C026D3`, `#92400E`, `#475569`, `#DB2777`, `#0369A1`; oscuro `#60A5FA`, `#A78BFA`, `#22D3EE`, `#E879F9`, `#D6A57A`, `#94A3B8`, `#F472B6`, `#7DD3FC`.
- Tipografía: `fontFamily: '"Outfit Variable", system-ui, sans-serif'`; se conservan `h4` 700, `h5` 500 y `button` sin mayúsculas.
- Overrides: `MuiListItemButton` deja `alpha(t.palette...)` (rompe con variables CSS) y usa `t.alpha(t.vars.palette.primary.main, 0.12)` (o `rgba(${t.vars.palette.primary.mainChannel} / 0.12)` si `theme.alpha` no existe en 9.6.0). `MuiAppBar`: `defaultProps.elevation = 0`; en claro fondo `primary.main`; en oscuro, con `t.applyStyles('dark', …)`, fondo `background.paper`, `color: text.primary`, `backgroundImage: 'none'` y borde inferior `divider` (P-02).
- Comentario de contraste: se reescribe con las medidas reales (CA-08), calculadas con el script de §12.

**`main.jsx` / `index.html`**

- `main.jsx`: `import '@fontsource-variable/outfit'` (sustituye las tres importaciones de Roboto). `ThemeProvider` sin cambios de props.
- `index.html`: `<title>Squared²</title>`, favicon nuevo y un `<script>` en línea en `<head>`, antes del módulo, que lee `localStorage['mui-mode']` y, si es `dark` (o `system`/ausente y `prefers-color-scheme: dark`), agrega la clase `dark` a `<html>` (si no, `light`). Replica lo que hace `InitColorSchemeScript` con `attribute: 'class'` y evita el parpadeo blanco (CA-14). Está en `try/catch` porque `localStorage` puede fallar.

**Gráficas (CA-10)**

- `IncomeExpenseChart` (ingresos `success`, gastos `error`) y `SavingsEvolutionChart` (`primary`): `theme.palette.x.main` → `theme.vars.palette.x.main` (cadenas `var(--mui-palette-…)`, válidas en SVG).
- `ExpensesByCategoryChart` deja de pintar categorías con colores de rol (hoy usa `primary`, `secondary`, `success`, `error` y `warning`, y una categoría «Mercado» en verde se leería como ingreso). `themeChartColors` se reemplaza por los ocho colores de `theme.vars.palette.chart` (`1`…`8`); con más categorías, MUI X los repite. `PALETTE_KEYS` y la lógica de `dark`/`light` se eliminan. Los ejes, la cuadrícula y el tooltip los colorea MUI X con el tema; se comprueba en oscuro (§12) y, si algún texto no se lee, se ajusta con `sx` sobre la gráfica con tokens del tema.
- El dashboard no usa gráficas de MUI X hoy (solo `reports/`); no hay más archivos que tocar.

**Después de cada acción**: `ThemeToggle` cambia el modo y MUI lo guarda; no hay recarga ni navegación.

## 8. Formularios

Ninguno.

## 9. Errores y estados

| Situación | Cómo se ve |
|-----------|------------|
| `localStorage` bloqueado | El script de `index.html` lo ignora y cae a `system`; MUI funciona sin persistir |
| `user.name` vacío o ausente | Avatar con `PersonIcon`, sin primer nombre, menú con solo el correo (CA-20) |
| `mode` aún indefinido (primer render) | `ThemeToggle` y el ítem de tema no se muestran hasta `ready` |
| Gráfica sin datos / cargando / error | Sin cambios (`ChartCard`, `ErrorAlert`) |

## 10. Permisos en la interfaz

Sin cambios. El selector de tema y la marca son visibles para toda sesión y para visitantes.

## 11. Diseño

**Barra superior (`AppLayout`)**

```
xs : [☰] [Squared²]                         [Avatar]
sm+: [☰ solo <md] [Squared²]        [☀/☾] [Avatar Laura ▾]
```

- `Toolbar` con `gap`; `BrandLogo` con `flexShrink: 0` (nunca se recorta, CA-19) y un `Box` con `flexGrow: 1` como espaciador.
- `ThemeToggle` con `display: { xs: 'none', sm: 'inline-flex' }`.
- Disparador del menú: `Button color="inherit"` con `Avatar` (28 px, `bgcolor: 'brand.lime'`, texto `brand.ink`) y, `display: { xs: 'none', sm: 'inline' }`, el primer nombre con `noWrap` y `maxWidth: 140`; `Tooltip` con el nombre completo. `aria-label` del botón = «Menú de usuario».
- Menú: encabezado (`Box px 2 py 1`, `maxWidth: 280`) con el nombre completo (`subtitle1`, `overflowWrap: 'anywhere'`) y el correo (`body2`, `text.secondary`, `overflowWrap: 'anywhere'`), `Divider`, «Mi perfil» (`PersonIcon`), ítem de tema solo `xs` (`display: { sm: 'none' }`; texto «Tema oscuro» / «Tema claro», íconos sol/luna) y «Cerrar sesión». El ítem de tema no cierra el menú (permite ver el cambio).
- Colores: claro = barra `primary` (grafito) con texto blanco y `²` lima; oscuro = barra `background.paper` con texto `text.primary` y `²` lima. La marca nunca se usa para montos (RN-04).

**Login y registro**

- Panel (desde `md`): fondo `brand.ink`, texto `brand.contrastText`. `BrandLogo size="large"`, lema «Tus cuentas, cuadradas.» (`h5`, `text.secondary`-claro vía `alpha` del tema) y los cuatro puntos.
- Móvil: `BrandLogo` sobre el formulario con `color: text.primary`.
- `ThemeToggle` arriba a la derecha de la columna del formulario (`position: absolute`, `top/right` de 8 px del tema).

**Textos:** «Squared²» (RN-02: carácter U+00B2 en texto plano), «Cambiar a tema oscuro», «Cambiar a tema claro», «Menú de usuario», «Mi perfil», «Cerrar sesión».

**Favicon (`public/favicon.svg`):** cuadrado redondeado `#1F2937` con un cuadrado menor `#84CC16` en la esquina superior derecha (el «²»). Es el único SVG con hex fuera de `theme.js`; no es código de interfaz.

## 12. Verificación manual

Antes: `npm run lint` y `npm run build` limpios. Backend en `dev` con base recién iniciada; frontend en `http://localhost:5173`. Para el nombre largo se registra una cuenta de prueba con nombre «María Fernanda de los Ángeles Restrepo» (el registro de `personal-edition` lo permite).

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | — | Medir contraste con un script de Node de un solo uso (en el *scratchpad*, no en el repo) para cada par texto/`main` y `success`/`error` sobre `paper` en ambos esquemas | Todos ≥ 4.5:1 (texto) y los ocho `chart` ≥ 3:1 sobre `paper`; medidas copiadas al comentario de `theme.js` | CA-06, CA-07, CA-08 |
| 2 | — | Abrir `/login` con el sistema en claro; después en oscuro y sin elección guardada | Sigue al sistema; panel grafito, `BrandLogo` con `²` lima, lema visible | CA-01, CA-02, CA-04, CA-13 |
| 3 | — | Elegir un modo con el ícono, recargar (con el modo oscuro) | Se conserva; sin parpadeo blanco al cargar | CA-12, CA-13, CA-14 |
| 4 | — | Ver pestaña y código | Título «Squared²», favicon nuevo, fuente Outfit (red apagada: sigue sirviendo, `@fontsource` empaquetada) | CA-03, CA-05 |
| 5 | `laura.perez` | Abrir `/dashboard` a 1280 px | Barra con logo, ícono de tema, avatar «LP» y primer nombre; clic abre menú con nombre, correo, Mi perfil y Cerrar sesión | CA-17, CA-18 |
| 6 | `laura.perez` | Reducir a 375 px y a 320 px | Sin nombre ni ícono de tema en la barra; el ítem de tema aparece en el menú y cambia el modo; el logo no se recorta | CA-16, CA-19 |
| 7 | cuenta de nombre largo | Repetir 5 y 6 | Primer nombre «María» con `Tooltip`; en el menú el nombre ocupa varias líneas; logo intacto desde 320 px | CA-17, CA-18, CA-19 |
| 8 | cuenta de una palabra / sin `name` (token editado en `localStorage` solo para la prueba) | Abrir la app | Una letra, o `PersonIcon`; sin errores en consola | CA-20 |
| 9 | `laura.perez` | En oscuro, recorrer `/accounts`, `/transactions` (diálogo y `Drawer` de filtros, tarjetas en móvil), `/budgets`, `/debts`, `/savings-plans`, `/reports`, `/profile` | Sin texto ilegible ni superficies blancas; chips y `Alert` legibles | CA-15 |
| 10 | `laura.perez` | En `/reports`, en claro y en oscuro (con 8 o más categorías de gasto para ver la repetición) | La dona usa los colores categóricos (ninguno verde ni rojo) y se distinguen entre sí; barras e ingresos/gastos conservan verde/rojo; ejes, cuadrícula, leyenda y tooltip legibles; ingresos verde, gastos rojo | CA-09, CA-10 |
| 11 | `laura.perez` | Ver montos, chips de deuda y alertas de presupuesto en ambos modos | Verde = ingreso/me deben, rojo = gasto/yo debo, ámbar = aviso; nunca lima | CA-09, RN-04 |
| 12 | `admin.sistema`, `sin.permisos` | Entrar y ver la barra | Misma barra; el menú lateral sigue filtrado por permisos | CA-16 |
| 13 | — | Buscar «Finanzas Personales» y hex fuera de `theme.js` (`grep`) | Solo quedan los identificadores técnicos permitidos (ruta, `base`, WAR) y documentos históricos; 0 hex en `src/` fuera de `theme.js` | CA-01, RN-01 |

## 13. Riesgos y decisiones

- **D-01 Token `brand`** — La spec no lo nombra, pero la barra y el panel necesitan grafito + lima fijos en los dos modos mientras `primary` cambia. Alternativas descartadas: usar `primary.main` (en oscuro el panel quedaría lima con `²` lima, invisible) o hex en los componentes (prohibido por RN-01). Se define en `theme.js`, que es el único lugar con hex.
- **D-02 `theme.vars` en JS** — Con `cssVariables`, `theme.palette` es solo el esquema por defecto; las gráficas deben leer `theme.vars.palette` o quedarían siempre en claro. `alpha()` de MUI falla con `var(...)`, por eso el override de `ListItemButton` cambia.
- **D-03 Script de modo en línea** — Se escribe a mano en `index.html` en lugar de renderizar `InitColorSchemeScript`, porque la app es una SPA sin render de servidor (la spec lo permite: «o su equivalente en línea»). Debe coincidir con la clave `mui-mode` y el selector `class` del tema; si MUI cambia la clave en una actualización, se revisa.
- **D-04 Riesgo: MUI X Charts 9.18.1 y variables CSS** — Se espera que lean `theme.vars`; se comprueba en el paso 10. Si algún texto del eje no cambia con el modo, se ajusta con `sx` y tokens del tema.
- **D-05 `secondary` oscuro gris, no lima claro** — Un lima más claro junto a otro lima no se distingue. Se invierte la pareja (claro: grafito + lima; oscuro: lima + gris claro). Hoy `secondary` solo lo usa la dona de gastos, que además pasa a `palette.chart`; en el paso 9 se busca cualquier otro uso (`StatCard`, botones) y se revisa. Se descartó dejar los colores de rol en la dona: chocan con verde = ingreso y rojo = gasto.
- **D-06 Fuente variable** — `@fontsource-variable/outfit` ya cubre 400, 500 y 700 en un solo archivo (CA-05 pide esos pesos).
- **Cambios que proponer a la memoria (al implementar, con confirmación):** `conventions.md` §Diseño («Identidad» → `BrandLogo` + «Squared²»; mención de dos esquemas y de `theme.vars` para valores en JS; fuente Outfit), `architecture.md` (estructura de `theme/`, `hooks/useThemeMode`, `utils/person`; fuente), `prd.md` (nombre), `AGENTS.md` (nombre y fila de `brand-theme`).
- **Dependencias de npm:** `@fontsource-variable/outfit` (añadir) y `@fontsource/roboto` (quitar), ambas ordenadas por la spec §7.
- **Backend:** ningún cambio.
