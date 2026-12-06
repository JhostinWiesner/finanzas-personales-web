# Tasks: Identidad visual y tema claro/oscuro (brand-theme)

| Campo | Valor |
|-------|-------|
| Slug | `brand-theme` |
| Plan | [`plan/brand-theme.md`](../plan/brand-theme.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-brand-theme` |
| Estado | Implementado |
| Bloqueos externos | Ninguno (no consume endpoints; el backend solo se necesita para iniciar sesión en los recorridos). |

## Progreso

- [x] T01 — Fuente Outfit y tema con dos esquemas
- [x] T02 — Utilidades de nombre: iniciales y primer nombre [P]
- [x] T03 — `useThemeMode`, `ThemeToggle` y script de modo inicial
- [x] T04 — `BrandLogo`, favicon y título
- [x] T05 — Barra superior y menú de usuario
- [x] T06 — Marca y selector de tema en login y registro
- [x] T07 — Colores de las gráficas desde el tema
- [x] T08 — Barrido del modo oscuro en todas las pantallas
- [x] T09 — Nombre Squared² en documentos y memoria [P]
- [x] T10 — Verificación final

**Para todas las tareas:** backend en perfil `dev`, frontend en `http://localhost:5173/finanzas-personales-front/`, contraseña `password123`. Los colores de §12 paso 1 se miden en T01. Los guiones de medición viven en el *scratchpad*, no en el repo.

---

## T01 — Fuente Outfit y tema con dos esquemas

**Cubre:** plan §7 (Tema, `main.jsx`), §13 D-01, D-02, D-05, D-06; CA-05, CA-06, CA-07, CA-08, CA-11, CA-13; RN-01, RN-04
**Depende de:** —

**Archivos**

- `[modificar]` `package.json`, `package-lock.json`
- `[modificar]` `src/main.jsx`
- `[modificar]` `src/theme/theme.js`

**Cambios**

- `npm install @fontsource-variable/outfit` y `npm uninstall @fontsource/roboto`.
- `main.jsx`: reemplazar las tres importaciones de Roboto por `import '@fontsource-variable/outfit'`.
- `theme.js`: `createTheme({ cssVariables: { colorSchemeSelector: 'class' }, defaultColorScheme: 'light', colorSchemes: { light: { palette }, dark: { palette } }, … })`.
  - Claro (CA-06): `primary` `#1F2937`, `secondary` lima `#84CC16` con texto `#1A2E05`, `success` `#15803D`, `error` `#B91C1C`, `warning` `#D97706` con texto oscuro, fondo `#F6F7F4`, papel `#FFFFFF`.
  - Oscuro (CA-07): `primary` `#A3E635` (texto `#1A2E05`), `secondary` gris claro `#E5E7EB` (texto `#111317`), `success` `#4ADE80`, `error` `#F87171`, `warning` `#FBBF24` (los tres con texto oscuro), fondo `#111317`, papel `#1A1D23`.
  - Token `brand` en ambos: `{ ink: '#1F2937', lime: '#84CC16', contrastText: '#FFFFFF' }`.
  - Token `chart` en ambos como objeto `1`…`8` con los colores propuestos en el plan §7 (sin verde, rojo ni ámbar).
  - `typography.fontFamily: '"Outfit Variable", system-ui, sans-serif'`; se conservan `h4` 700, `h5` 500 y `button`.
  - Overrides: `MuiListItemButton` sin `alpha(t.palette…)` (usar `t.alpha(t.vars.palette.primary.main, 0.12)`; si `theme.alpha` no existe en 9.6.0, `rgba(${t.vars.palette.primary.mainChannel} / 0.12)`); `MuiAppBar` con `elevation 0`, fondo `primary.main` en claro y, con `t.applyStyles('dark', …)`, fondo `background.paper`, `color: text.primary`, `backgroundImage: 'none'` y borde inferior `divider` (P-02).
- Medir el contraste con un script de Node de un solo uso (en el *scratchpad*): cada texto sobre su `main`, `success`/`error` sobre `paper` en ambos esquemas y los 8 `chart` contra `paper` (≥ 4.5:1 texto, ≥ 3:1 gráfico). Ajustar los valores que no cumplan y copiar las medidas reales al comentario de contraste de `theme.js` (CA-08).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/dashboard` → la app se ve en grafito/lima con Outfit, sin errores de consola; botones, chips, menú lateral con ítem activo y `Alert` correctos (CA-05, CA-06). Poner el sistema operativo en oscuro y recargar → la app sigue al sistema (CA-13; el selector llega en T03, por ahora se comprueba con la clase `dark` en `<html>`).
- `grep` de hex en `src/` fuera de `theme.js`: 0 resultados (RN-01).

**Commit:** `feat(brand-theme): add Outfit font and light and dark color schemes (brand-theme T01)`

---

## T02 — Utilidades de nombre: iniciales y primer nombre [P]

**Cubre:** plan §5 (`utils/person.js`); CA-20
**Depende de:** —

**Archivos**

- `[nuevo]` `src/utils/person.js`

**Cambios**

- `getInitials(name)`: primera letra, en mayúscula, de las dos primeras palabras; una palabra → una letra; vacío, `null` o solo espacios → `''`.
- `getFirstName(name)`: primera palabra o `''`.
- Funciones puras con exports con nombre y JSDoc de encabezado con responsable.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Comprobación con Node (en el *scratchpad*): `getInitials('Laura Pérez')` → `LP`; `'María Fernanda de los Ángeles Restrepo'` → `MF`; `'Admin'` → `A`; `''`, `null` y `'   '` → `''`; `getFirstName('María Fernanda…')` → `María` (CA-20).

**Commit:** `feat(brand-theme): add name helpers for avatar initials (brand-theme T02)`

---

## T03 — `useThemeMode`, `ThemeToggle` y script de modo inicial

**Cubre:** plan §5, §6 (`ThemeToggle`), §7 (`index.html`), §13 D-03; CA-12, CA-13, CA-14
**Depende de:** T01

**Archivos**

- `[nuevo]` `src/hooks/useThemeMode.js`
- `[nuevo]` `src/components/ThemeToggle.jsx`
- `[modificar]` `index.html`

**Cambios**

- `useThemeMode()` → `{ ready, isDark, toggle }` sobre `useColorScheme()`: `ready` es `false` mientras `mode` es `undefined`; `isDark` resuelve `system` con `systemMode`; `toggle` guarda con `setMode` el modo opuesto explícito.
- `ThemeToggle`: `IconButton color="inherit"` con `LightModeIcon`/`DarkModeIcon`, `aria-label` «Cambiar a tema oscuro» / «Cambiar a tema claro», props `edge` y `sx` opcionales; devuelve `null` si `!ready`.
- `index.html`: `<script>` en línea en `<head>` (antes del módulo), dentro de `try/catch`: lee `localStorage['mui-mode']` y, si es `dark` o (`system`/ausente y `prefers-color-scheme: dark`), agrega la clase `dark` a `<html>`; si no, `light`.
- Montar `ThemeToggle` provisionalmente en `AppLayout` para probarlo; el diseño final se hace en T05.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → pulsar el ícono → la app cambia de modo; recargar en oscuro → no hay parpadeo blanco (CA-14, probar también con «Throttling» de CPU en DevTools); borrar `localStorage['mui-mode']` → sigue al sistema (CA-13); el `aria-label` cambia con el modo (CA-12).

**Commit:** `feat(brand-theme): add theme mode toggle and no-flash initial script (brand-theme T03)`

---

## T04 — `BrandLogo`, favicon y título

**Cubre:** plan §6 (`BrandLogo`), §11 (favicon); CA-02, CA-03; RN-02
**Depende de:** T01

**Archivos**

- `[nuevo]` `src/components/BrandLogo.jsx`
- `[modificar]` `public/favicon.svg`
- `[modificar]` `index.html`

**Cambios**

- `BrandLogo({ size = 'medium' })` (`'medium'` | `'large'`): contenedor con `role="img"` y `aria-label="Squared²"`; ícono propio con `SvgIcon` (cuadrado redondeado con un cuadrado menor en `brand.lime`, no un ícono de MUI); palabra «Squared» (peso 700, `color: inherit`) y `<sup>²</sup>` en `brand.lime`; ícono y texto con `aria-hidden`. Tamaños con la escala del tema.
- `favicon.svg`: cuadrado redondeado `#1F2937` con un cuadrado menor `#84CC16` en la esquina superior derecha; reemplaza el rayo morado de Vite.
- `index.html`: `<title>Squared²</title>`.
- Montar `BrandLogo` provisionalmente (por ejemplo, en `AppLayout` en lugar del texto) para verlo en claro y oscuro.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: la pestaña muestra «Squared²» y el favicon nuevo (CA-03); el logo se ve en ambos modos con el «²» lima como superíndice (CA-02); el lector de pantalla/inspector muestra `role="img"` y `aria-label="Squared²"`.

**Commit:** `feat(brand-theme): add BrandLogo, favicon and Squared² title (brand-theme T04)`

---

## T05 — Barra superior y menú de usuario

**Cubre:** plan §6 (modificados), §11 (barra); HU-04, CA-12, CA-16 a CA-20, P-02, P-03
**Depende de:** T02, T03, T04

**Archivos**

- `[modificar]` `src/layouts/AppLayout.jsx`
- `[modificar]` `src/layouts/UserMenu.jsx`

**Cambios**

- `AppLayout`: `Toolbar` con botón de menú (solo `< md`), `BrandLogo` con `flexShrink: 0`, espaciador `flexGrow: 1`, `ThemeToggle` con `display: { xs: 'none', sm: 'inline-flex' }` y `UserMenu`. Pasa `name={user?.name}` y `email={user?.sub}`. Se quita el `Typography` «Finanzas Personales» y el comentario de encabezado se actualiza.
- `UserMenu({ name, email, onProfile, onLogout })`:
  - Disparador `Button color="inherit"` (`aria-label` «Menú de usuario», `aria-haspopup`, `aria-expanded`) con `Avatar` de 28 px (`bgcolor: 'brand.lime'`, texto `brand.ink`) con `getInitials(name)` o `PersonIcon` si está vacío, y el primer nombre (`getFirstName`) con `noWrap`, `maxWidth: 140` y `display: { xs: 'none', sm: 'inline' }`, envuelto en `Tooltip` con el nombre completo.
  - Encabezado del menú (`maxWidth: 280`): nombre completo (`subtitle1`) y correo (`body2`, `text.secondary`), ambos con `overflowWrap: 'anywhere'`, y `Divider`.
  - Ítems: «Mi perfil», ítem de tema solo en `xs` (`display: { sm: 'none' }`, «Tema oscuro» / «Tema claro» con ícono, usa `useThemeMode`, no cierra el menú) y «Cerrar sesión».
- Quitar los montajes provisionales de T03 y T04.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` a 1280 px → logo, ícono de tema, avatar «LP» y «Laura»; el menú muestra nombre, correo, Mi perfil y Cerrar sesión (CA-17, CA-18); «Mi perfil» navega a `/profile` y «Cerrar sesión» va a `/login`.
- 375 px y 320 px → solo menú, logo y avatar; el ítem de tema aparece en el menú y cambia el modo (CA-16).
- Cuenta de prueba registrada con nombre «María Fernanda de los Ángeles Restrepo» → «María» con `Tooltip`, nombre completo en varias líneas en el menú, logo intacto desde 320 px (CA-19).
- Nombre de una palabra y nombre vacío (token editado en `localStorage`, solo para la prueba) → una letra o `PersonIcon`, sin errores en consola (CA-20).
- Modo oscuro → barra en papel oscuro con borde y logo con «²» lima (P-02). `admin.sistema` y `sin.permisos` → misma barra, menú lateral filtrado.

**Commit:** `feat(brand-theme): redesign top bar with logo, avatar and theme switch (brand-theme T05)`

---

## T06 — Marca y selector de tema en login y registro

**Cubre:** plan §6 (`AuthBrand`, `AuthLayout`), §11 (login); CA-01, CA-04, CA-12; C-01
**Depende de:** T03, T04

**Archivos**

- `[modificar]` `src/layouts/AuthBrand.jsx`
- `[modificar]` `src/layouts/AuthLayout.jsx`

**Cambios**

- `AuthBrand`: ambas variantes usan `BrandLogo` (`size="large"` en el panel); se quita `APP_NAME` y el ícono de billetera. El panel agrega el lema «Tus cuentas, cuadradas.» bajo el logo y conserva los cuatro puntos. En móvil el logo va con `color: text.primary`. Actualizar el JSDoc.
- `AuthLayout`: el panel pasa a `bgcolor: 'brand.ink'` con texto `brand.contrastText` (sin degradado de `primary`); `ThemeToggle` fijo arriba a la derecha de la columna del formulario, visible en todos los anchos.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido sin sesión: `/login` y `/register` en claro y oscuro, a 1280, 768 y 375 px → panel grafito con logo y lema (escritorio), logo sobre el formulario (móvil), ícono de tema siempre visible y funcional; ningún texto ilegible; el inicio de sesión de `laura.perez` sigue funcionando (CA-04, CA-12).

**Commit:** `feat(brand-theme): apply brand and theme switch to login and register (brand-theme T06)`

---

## T07 — Colores de las gráficas desde el tema

**Cubre:** plan §7 (Gráficas), §13 D-02, D-04, D-05; CA-09, CA-10; RN-04
**Depende de:** T01

**Archivos**

- `[modificar]` `src/pages/reports/components/IncomeExpenseChart.jsx`
- `[modificar]` `src/pages/reports/components/SavingsEvolutionChart.jsx`
- `[modificar]` `src/pages/reports/components/ExpensesByCategoryChart.jsx`

**Cambios**

- `IncomeExpenseChart` y `SavingsEvolutionChart`: `theme.palette.x.main` → `theme.vars.palette.x.main` (ingresos `success`, gastos `error`, ahorro `primary`).
- `ExpensesByCategoryChart`: eliminar `PALETTE_KEYS` y `themeChartColors`; los colores de las porciones salen de `theme.vars.palette.chart` (`1`…`8`, repetidos por MUI X si hay más categorías). Actualizar el comentario del archivo.
- Si algún texto del eje, la cuadrícula o el tooltip no cambia con el modo, ajustarlo con `sx` sobre la gráfica usando tokens del tema.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/reports` en claro y en oscuro → barras de ingresos verdes y gastos rojas; la dona usa colores categóricos sin verde ni rojo y distinguibles entre sí; con 8 o más categorías los colores se repiten sin error; ejes, cuadrícula, leyenda y tooltip se leen en ambos modos (CA-09, CA-10).

**Commit:** `feat(brand-theme): read chart colors from the theme with a categorical palette (brand-theme T07)`

---

## T08 — Barrido del modo oscuro en todas las pantallas

**Cubre:** CA-15, CA-09, RN-01, RN-04; plan §12 pasos 9 y 11, D-05
**Depende de:** T05, T06, T07

**Archivos**

- `[modificar]` solo los componentes donde el recorrido encuentre un problema (si no hay ninguno, la tarea no produce commit).

**Cambios**

- Recorrer en oscuro (y revisar en claro lo tocado): `/accounts`, `/transactions` (diálogo, `Drawer` de filtros y tarjetas en móvil), `/budgets`, `/debts`, `/savings-plans`, `/reports`, `/profile`, `ConfirmDialog`, `FormDialog`, menús y notificaciones.
- Corregir texto ilegible o superficies blancas sueltas usando tokens del tema (nunca hex ni `style`); revisar que ningún componente use `color="secondary"` esperando lima, y que `theme.palette.*` leído en JavaScript pase a `theme.vars.*` donde dependa del modo (D-02).
- Anotar cada hallazgo y corrección en el informe.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` en oscuro por todas las pantallas anteriores → sin texto ilegible ni superficies blancas; montos, chips de deuda y alertas de presupuesto conservan verde (ingreso/me deben), rojo (gasto/yo debo) y ámbar (aviso), nunca lima (CA-09, CA-15).

**Commit:** `fix(brand-theme): fix dark mode readability across screens (brand-theme T08)` (solo si hubo cambios)

---

## T09 — Nombre Squared² en documentos y memoria [P]

**Cubre:** CA-01; RN-02; plan §13 (cambios a la memoria)
**Depende de:** —

**Archivos**

- `[modificar]` `README.md`
- `[modificar]` `AGENTS.md`
- `[modificar]` `.claude/memory/prd.md`, `.claude/memory/architecture.md`, `.claude/memory/conventions.md`

**Cambios**

- Reemplazar «Finanzas Personales» por **Squared²** (carácter U+00B2) donde sea el nombre visible. No cambiar identificadores técnicos (ruta `/finanzas-personales-front/`, `base` de Vite, nombre del WAR, repositorio hermano `../finanzas-personales`, URL del API).
- `AGENTS.md`: agregar la fila de `brand-theme` al índice de features (Responsable A, spec `Clarificada`, plan `Aprobado`, tareas `Pendiente`).
- `conventions.md` §Diseño: la línea «Identidad» pasa a `BrandLogo` + «Squared²»; mencionar los dos esquemas, `theme.vars.*` para valores leídos en JavaScript, la fuente Outfit y los tokens `brand` y `chart` (confirmar con la persona antes de editar la memoria).
- `architecture.md`: estructura de `theme/`, `hooks/useThemeMode`, `utils/person` y la fuente; `prd.md`: el nombre.
- Los documentos históricos (specs, planes, tareas de otros features y `explanations/`) no se reescriben.

**Validación**

- `npm run lint` y `npm run build` en verde.
- `grep -rn "Finanzas Personales"` en `README.md`, `AGENTS.md`, `index.html`, `src/` y `.claude/memory/` → solo quedan identificadores técnicos justificados.

**Commit:** `docs(brand-theme): rename app to Squared² in README and memory (brand-theme T09)`

---

## T10 — Verificación final

**Cubre:** todo el feature

**Validación**

- [ ] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [ ] Recorrido completo del plan (§12, pasos 1 a 13) sobre una base recién iniciada del backend, con `laura.perez`, `admin.sistema`, `sin.permisos` y la cuenta de nombre largo.
- [ ] Contraste medido (T01) y comentario de `theme.js` con las medidas reales (CA-08).
- [ ] Sin parpadeo blanco al recargar en oscuro, sin Google Fonts en la pestaña de red (CA-05, CA-14).
- [ ] Requisito de calidad 8 (diseño) en las pantallas tocadas: estilos del tema, colores semánticos, todo botón con acción, hover/foco/deshabilitado/carga, navegación clara.
- [ ] Toda HU, CA y RN de la spec está cubierta (tabla de trazabilidad del plan §1).
- [ ] Informe `tasks/brand-theme-report.md` (con las decisiones D-01 a D-06 y los hallazgos de T08) y estados actualizados: spec, plan y tasks → `Implementado`; `AGENTS.md` al día.

**Commit:** `chore(brand-theme): verify feature (brand-theme T10)` (solo si hubo cambios)
