# Spec: Identidad visual y tema claro/oscuro (brand-theme)

| Campo | Valor |
|-------|-------|
| Slug | `brand-theme` |
| Responsable | A — Jhostin |
| Estado | Implementado |
| Última actualización | 2026-12-05 |
| Fuentes | `src/theme/theme.js`, `src/layouts/AppLayout.jsx`, `UserMenu.jsx`, `AuthBrand.jsx`, `index.html`, `public/favicon.svg`, `README.md`; `conventions.md` (§Diseño); `specs/ui-polish.md` (contraste, colores con significado). No consume endpoints. |

## 1. Contexto y objetivo

La app se llamaba «Finanzas Personales», usaba Roboto y un azul genérico de MUI. Pasa a ser un proyecto de portafolio con identidad propia:

- **Nombre:** **Squared²**, de «cuentas cuadradas» (*squared up*). El «²» es el sello visual del logo.
- **Dirección visual C («Sobrio»):** grafito con acento lima y fuente **Outfit**.
- **Tema claro y oscuro,** que hoy no existe.

También se arregla la barra superior: hoy el título y el nombre de la persona compiten por el espacio y ambos se recortan con «…».

Este feature no cambia pantallas ni flujos. Solo cambia el tema, la marca y la barra superior.

## 2. Actores y visibilidad

| Actor | Qué cambia |
|-------|------------|
| Visitante | Login y registro con la marca Squared², la nueva paleta y el selector de tema. |
| Cualquier sesión (USER, ADMIN, sin permisos) | Toda la app con la nueva paleta y fuente; selector de tema en la barra; barra sin recortes. |

## 3. Historias de usuario

### HU-01: Reconocer la app por su nombre y su logo
Como visitante quiero ver una marca clara para recordar la app.

**Criterios de aceptación**

- **CA-01** — Dado cualquier lugar donde hoy dice «Finanzas Personales» (barra superior, `AuthBrand`, `<title>`, README, `AGENTS.md`, `.claude/memory`), cuando se revisa, entonces dice **Squared²**. En identificadores técnicos (rutas, nombres de archivo, `base` de Vite, nombre del WAR) **no** se cambia nada (ver Fuera de alcance).
- **CA-02** — Dado el logo, cuando se muestra, entonces es un componente `BrandLogo` reutilizable: un ícono cuadrado (marca propia en SVG, no un ícono de MUI) y la palabra «Squared» con el «²» en el color de acento (lima), como superíndice real (`<sup>`), y con `aria-label="Squared²"`.
- **CA-03** — Dado el `<title>` del documento, cuando se carga la app, entonces es «Squared²», y la pestaña muestra un favicon nuevo con la misma marca cuadrada.
- **CA-04** — Dado el panel de bienvenida del login (escritorio), cuando se ve, entonces muestra `BrandLogo` y el lema «Tus cuentas, cuadradas.» debajo, con los cuatro puntos actuales. En pantallas pequeñas, donde el panel se oculta, el lema aparece bajo el logo, sobre el formulario (cambio del 2026-12-06).

### HU-02: Una paleta y una fuente propias
Como persona usuaria quiero una interfaz con personalidad, cómoda de leer.

**Criterios de aceptación**

- **CA-05** — Dado el tema, cuando se revisa, entonces la tipografía es **Outfit** autoalojada con `@fontsource-variable/outfit` (sin Google Fonts: debe funcionar sin internet en el Tomcat), y se desinstala `@fontsource/roboto`. Los pesos usados son 400, 500 y 700.
- **CA-06** — Dada la paleta clara, cuando se revisa, entonces usa: `primary` grafito `#1F2937`, `secondary` lima `#84CC16` con texto `#1A2E05`, `success` `#15803D`, `error` `#B91C1C`, `warning` `#D97706` con texto oscuro, fondo `#F6F7F4` y papel `#FFFFFF`. Valores finales ajustables tras medir el contraste (CA-08).
- **CA-07** — Dada la paleta oscura, cuando se revisa, entonces el `primary` pasa a lima (`#A3E635`, texto `#1A2E05`) porque el grafito no se ve sobre fondo oscuro; fondo `#111317`, papel `#1A1D23`, y `success`, `error` y `warning` en tonos claros (`#4ADE80`, `#F87171`, `#FBBF24`).
- **CA-08** — Dadas ambas paletas, cuando se mide el contraste, entonces todo texto sobre su color `main` y los textos `success`/`error` usados para montos sobre `background.paper` cumplen WCAG AA (≥ 4.5:1). El comentario de contraste de `theme.js` se actualiza con las medidas reales.
- **CA-09** — Dados los colores con significado (ingresos y «me deben» en verde, gastos y «yo debo» en rojo, avisos en ámbar), cuando se cambia la paleta, entonces conservan su significado en las dos paletas (`ui-polish` CA-03). El lima es de **marca y acento**, no de «ingreso».
- **CA-10** — Dadas las gráficas de MUI X, cuando se ven en cualquier tema, entonces sus colores salen del tema (no de la paleta por defecto de MUI X) y los ejes, la cuadrícula y los tooltips se leen en ambos modos.

### HU-03: Elegir tema claro u oscuro
Como persona usuaria quiero usar la app en modo oscuro de noche.

**Criterios de aceptación**

- **CA-11** — Dado el tema, cuando se construye, entonces usa `createTheme({ cssVariables: { colorSchemeSelector: 'class' }, colorSchemes: { light, dark } })` de MUI 9, y los componentes siguen leyendo `theme.palette.*` sin saber en qué modo están.
- **CA-12** — Dado el selector de tema (`ThemeToggle`: `IconButton` sol/luna con `aria-label` «Cambiar a tema oscuro» / «Cambiar a tema claro», que usa `useColorScheme()`), cuando se ve, entonces: en la barra desde `sm` aparece como ícono; en `xs` aparece como ítem dentro del menú de usuario (CA-16, CA-18); y en login y registro (sin menú de usuario) aparece siempre como ícono, en cualquier ancho.
- **CA-13** — Dada la primera visita, cuando no hay elección guardada, entonces el modo sigue al sistema operativo (`defaultMode: 'system'`); al elegir uno, se recuerda en el navegador entre visitas (lo hace MUI con `localStorage`).
- **CA-14** — Dada una recarga en modo oscuro, cuando la página carga, entonces no hay parpadeo blanco: `index.html` aplica la clase del modo antes de que cargue React (`InitColorSchemeScript` o su equivalente en línea).
- **CA-15** — Dado el modo oscuro, cuando se recorren todas las pantallas (incluidos diálogos, menús, `Drawer` de filtros, tarjetas de movimientos, chips y `Alert`), entonces no hay texto ilegible ni superficies blancas sueltas.

### HU-04: Una barra superior que no se recorte
Como persona usuaria quiero ver la marca y saber con qué cuenta entré, en cualquier pantalla.

**Criterios de aceptación**

- **CA-16** — Dada la barra en celular (`xs`), cuando se ve, entonces muestra el botón de menú, `BrandLogo` y, a la derecha, un `Avatar` con las iniciales de la persona; no muestra el nombre ni el ícono de tema (va en el menú de usuario).
- **CA-17** — Dada la barra desde `sm`, cuando se ve, entonces muestra además el ícono de tema y el **primer nombre** junto al avatar, con ancho máximo y `Tooltip` con el nombre completo si se recorta.
- **CA-18** — Dado el menú de usuario, cuando se abre, entonces su encabezado muestra el nombre completo y el correo (que pueden ocupar varias líneas), seguido de «Mi perfil», el ítem de tema (solo en `xs`: «Tema oscuro» / «Tema claro», con ícono) y «Cerrar sesión».
- **CA-19** — Dado cualquier ancho desde 320 px y un nombre largo («María Fernanda de los Ángeles Restrepo»), cuando se ve la barra, entonces el logo nunca se recorta ni aparece con «…».
- **CA-20** — Dado un nombre de una sola palabra o vacío, cuando se calculan las iniciales, entonces el avatar muestra una o dos letras (o un ícono de persona si no hay nombre), sin errores.

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | Ningún componente usa colores sueltos; todo sale de `theme.palette.*` (y `theme.vars.*` donde haga falta). Sigue vigente con dos esquemas. | `conventions.md` §Diseño |
| RN-02 | El nombre visible es «Squared²»; en texto plano sin formato (README, `<title>`) se escribe con el carácter `²` (U+00B2). | decisión del usuario 2026-12-05 |
| RN-03 | La preferencia de tema es solo del navegador; no se guarda en el backend. | — |
| RN-04 | Los colores de marca (grafito, lima) no reemplazan a los semánticos: un monto nunca se pinta lima. | `ui-polish` CA-03 |

## 5. Datos que se muestran

| Dato | Fuente | Formato |
|------|--------|---------|
| Iniciales del avatar | claim `name` del JWT | Primera letra de las dos primeras palabras, en mayúscula |
| Primer nombre | claim `name` | Primera palabra |
| Correo en el menú | claim `sub` | Tal cual |

## 6. Pantallas y acciones

| Pantalla o pieza | Cambio |
|------------------|--------|
| `theme/theme.js` | Dos esquemas, Outfit, nueva paleta, `cssVariables`. |
| `main.jsx` / `index.html` | Script de modo inicial, fuente, `<title>`, favicon. |
| `components/BrandLogo.jsx` (nuevo) | Logo reutilizable. |
| `components/ThemeToggle.jsx` (nuevo) | Botón sol/luna. |
| `layouts/AppLayout.jsx`, `UserMenu.jsx` | Barra de HU-04. |
| `layouts/AuthBrand.jsx`, `AuthLayout.jsx` | Logo, lema y selector de tema. |
| Gráficas de reportes y dashboard | Colores desde el tema (CA-10). |
| `README.md`, `AGENTS.md`, `.claude/memory` | Nombre nuevo. |

## 7. Dependencias

- `personal-edition` en `main` (ya fusionado).
- Paquete nuevo: `@fontsource-variable/outfit`. Se quita `@fontsource/roboto`.

## 8. Fuera de alcance

- Renombrar repositorios, la ruta `/finanzas-personales-front/`, el WAR o el paquete Java (romperían el despliegue y los enlaces).
- La marca en el backend (pantallas MVC y Swagger): se puede hacer después con la misma paleta.
- Componentes reutilizables de filtros y tarjetas para otras páginas (feature aparte, `list-patterns`).
- Logo en mapa de bits o variantes para redes sociales.
- El artifact de la sustentación del taller: no se actualiza ni se toca (decisión C-04).
- Fondo lima en la barra superior (descartado, C-02).

## 9. Preguntas abiertas

Ninguna. Resueltas en la ronda 1 (sección 10).

## 10. Clarificaciones

### Ronda 1 — 2026-12-05

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | Lema bajo el logo en el login (P-01). | A) «Tus cuentas, cuadradas.» · B) «Finanzas personales, cuadradas.» · C) «Tus finanzas, sin rodeos.» | A: corto y conserva el juego con «squared up». | CA-04 |
| C-02 | Color de la barra superior en modo oscuro (P-02). | A) Papel oscuro `#1A1D23` con logo lima · B) Lima | A: más sobria y no compite con los colores semánticos. | CA-07, CA-15, HU-04 |
| C-03 | Ubicación del selector de tema en celular (P-03). | A) Ícono siempre en la barra · B) Ícono desde `sm`; en `xs` dentro del menú de usuario | B: libera espacio a 320 px. En login y registro no hay menú de usuario, así que ahí el ícono se ve siempre. | CA-12, CA-16, CA-17, CA-18 |
| C-04 | Artifact de la sustentación del taller (P-04). | A) Dejarlo como evidencia · B) Actualizarlo | Ya no interesa: no se toca y queda fuera de alcance. | §8 |

**Cambios aplicados a la spec**

- CA-04: lema fijo «Tus cuentas, cuadradas.».
- CA-12 reescrito: dónde vive `ThemeToggle` según ancho y pantalla.
- CA-16, CA-17, CA-18: el ícono de tema sale de la barra en `xs` y pasa al menú de usuario; desde `sm` está en la barra.
- §8: se agregan el artifact y la barra lima como fuera de alcance.
- §9: sin preguntas abiertas; estado `Clarificada`.

**Cambios pendientes fuera de la spec** (requieren confirmación)

- `conventions.md` §Diseño, línea «Identidad»: hoy dice «sin logo de imagen; icono de `@mui/icons-material` + «Finanzas Personales»»; debe pasar a `BrandLogo` + «Squared²». También el nombre en `prd.md`, `architecture.md` y `AGENTS.md` (CA-01); se hace en la implementación, no ahora.
- Fila de `brand-theme` en el índice de `AGENTS.md` (aún no existe).
