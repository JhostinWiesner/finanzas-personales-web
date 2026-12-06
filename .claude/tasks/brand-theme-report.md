# Informe de implementación: Identidad visual y tema claro/oscuro (brand-theme)

| Campo | Valor |
|-------|-------|
| Slug | `brand-theme` |
| Rama | `feature/front-brand-theme` |
| Fecha de inicio | 2026-12-05 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `useAuth` | `hooks/` | `user.name` y `user.sub` en la barra |
| `ChartCard`, `ErrorAlert` | `components/` | estados de las gráficas, sin cambios |
| `NavList`, `navItems.js` | `layouts/` | menú lateral, sin cambios |
| `theme` (exportado) | `theme/theme.js` | `ThemeProvider` de `main.jsx`, mismo nombre de export |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `theme.js` | `theme/` | dos esquemas, variables CSS, tokens `brand` y `chart`, override de `MuiAppBar` y de `MuiListItemButton` |
| `AppLayout`, `UserMenu`, `AuthBrand`, `AuthLayout` | `layouts/` | T03 a T06 |
| Tres gráficas de `pages/reports/components/` | — | T07 |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| `BrandLogo`, `ThemeToggle` | no hay logo ni selector de tema; se usan en dos sitios |
| `hooks/useThemeMode.js` | lo usan el ícono y el ítem del menú de usuario |
| `utils/person.js` | no existe un helper de iniciales ni de primer nombre (`utils/format.js` solo tiene dinero y fechas) |

### Contradicciones entre el código, la memoria y el backend

- `conventions.md` §Diseño dice «sin logo de imagen; icono de MUI + Finanzas Personales»; la spec lo reemplaza por `BrandLogo` y «Squared²». Se actualiza en T09 con confirmación.
- `theme.alpha` existe en los tipos de MUI 9.6.0 (`createThemeNoVars.d.ts`); se verifica que funcione con `theme.vars` en T01.
- `@mui/x-charts` está en `^9.18.1` y `@mui/material` en 9.6.0 (el plan decía «MUI X 9.18.1»: correcto).
- Backend: ninguna (el feature no consume endpoints).

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| T01 | `6ff58ad` | 5 | lint 0/0 + build OK; contraste medido (todos ≥ 4.5:1, chart ≥ 4.6:1); en Node: `theme.vars`, `t.alpha` y `applyStyles('dark')` generan variables CSS. **Falta el recorrido en navegador** (pedido a la persona) | `t.alpha` sí existe en 9.6.0; no hizo falta el plan B con `mainChannel`. Contraste: nada que ajustar |
| T02 | `64e3903` | 1 | lint 0/0 + build OK; Node: LP, MF, A, vacío/null/espacios → '', primer nombre María (CA-20) | Ninguna |
| T03 | `6a0b9bf` | 4 | lint 0/0 + build OK; recorrido en navegador pendiente de la persona (cambio de modo, recarga sin parpadeo, sigue al sistema) | ThemeToggle montado provisionalmente en AppLayout (se rehace en T05) |
| T04 | `fb67f84` | 4 | lint 0/0 + build OK; recorrido en navegador pendiente de la persona (pestaña «Squared²», favicon, logo en ambos modos, role=img) | BrandLogo montado provisionalmente en AppLayout (se rehace en T05) |
| T05 | `8e0d033` | 2 | lint 0/0 + build OK; recorrido en navegador pendiente de la persona (1280/375/320 px, nombre largo, nombre vacío, oscuro) | Ninguna |
| T06 | `e363419` | 2 | lint 0/0 + build OK; recorrido en navegador pendiente de la persona (/login y /register en claro/oscuro a 1280, 768 y 375 px) | Ninguna |
| T07 | `4a92c2b` | 3 | lint 0/0 + build OK; recorrido en navegador pendiente de la persona (/reports en claro y oscuro, dona con 8+ categorías, ejes y tooltip legibles) | Riesgo D-04 (MUI X Charts con variables CSS) sin comprobar hasta el recorrido |
| T08 | — | 0 | Recorrido en navegador por la persona en claro y oscuro: todo se ve bien, sin hallazgos | Sin cambios, sin commit |
| T09 | `5653f1e` | 5 | grep de «Finanzas Personales»: solo quedan identificadores técnicos y documentos históricos | Ninguna |
