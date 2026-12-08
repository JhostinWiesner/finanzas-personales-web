# Squared² — Web

A personal finance single-page application built with **React 19** and **Material UI**. It lets people track income and expenses across their accounts, set monthly budgets, keep tabs on debts, and save toward goals — alone or with others through shared savings plans.

This is the frontend. It consumes the REST API in [finanzas-personales-api](https://github.com/JhostinWiesner/finanzas-personales-api), authenticating with JWT.

**Live demo:** [squared-3tek.onrender.com](https://squared-3tek.onrender.com/) — sign up with any email to try it.

> The API runs on Render's free plan, which sleeps after 15 minutes without traffic. If it is asleep, the first visit can take a few minutes while it starts; the app shows a notice in the meantime and continues on its own when the server is ready.

## Features

- **One base currency per user** — chosen at sign-up from the ISO 4217 list and used to format every amount; it cannot be changed later.
- **Accounts and categories** — balance per account and a consolidated balance; global and personal categories.
- **Transactions** — paginated list with filters by date range, type, category and account; recurring transactions that are confirmed in one step.
- **Budgets** — monthly cap per expense category, with consumption, remaining amount and alerts when a budget is near or over its limit; suggestions copied from the previous month.
- **Debts** — what I owe and what I'm owed, partial payments, and upcoming or overdue due dates.
- **Savings plans** — individual or shared goals (shared plans require the same currency), invitations by email, contributions from any account and progress tracking.
- **Dashboard and reports** — monthly summary plus charts for expenses by category, income vs. expenses and savings evolution.
- **Responsive lists** — tables on desktop, cards on mobile, and segmented filters that stay in view; light and dark themes that follow the system by default.
- **Profile** — personal data, base currency (read-only) and password change.
- **Administration** — catalog management (account types, global categories) for administrators.
- **Role- and permission-based access** — the menu and routes adapt to the permissions carried in the JWT.

## Tech stack

| Area | Choice |
|------|--------|
| Framework | React 19 + Vite 8 |
| Routing | React Router 8 (`react-router`, data mode) |
| HTTP | Axios, one shared instance with interceptors |
| Auth | JWT stored client-side, decoded with `jwt-decode` |
| UI | Material UI 9 (light and dark themes, Outfit font), MUI X Charts |
| Code quality | ESLint 10 with a strict configuration (`--max-warnings 0`) |

## Architecture

```mermaid
flowchart LR
  Page[Page] --> Hook[useFetch / useForm]
  Hook --> Service[services/*Service.js]
  Service --> Axios[api/axiosClient.js]
  Axios -->|Bearer token| API[(REST API)]
  API -->|JSON or ProblemDetail| Axios
  Router[router.jsx] --> Guard[ProtectedRoute]
  Guard --> Page
  Auth[AuthProvider] -.-> Guard
  Auth -.-> Page
```

```
src/
├── api/           Single Axios instance: base URL, bearer token, 401 handling
├── services/      One async function per API endpoint, grouped by resource
├── context/       Session (AuthProvider) and global notifications (NotificationProvider)
├── hooks/         useFetch, useForm, useDebounce, useAuth, useNotification
├── router/        Route tree and ProtectedRoute (session, role and permission guards)
├── layouts/       App shell with a permission-aware menu; split login/register layout
├── components/    Reusable presentational components (DataTable, FormDialog, StatCard…)
├── pages/         One folder per feature, each with its own components/
├── theme/         The only source of colors and typography
├── utils/         Session, permissions, API error parsing, money and date formatting
└── constants/     Domain codes mapped to labels and colors
```

### Design decisions

- **Global state only where it is truly global.** React Context holds the session and the notification snackbar. Server data lives in each page through `useFetch`, so the API stays the single source of truth — no Redux or Zustand needed.
- **One data-loading hook.** `useFetch(fetcher, deps)` returns `{ data, loading, error, reload }`, reloads when its dependencies change and discards stale responses, so every screen handles loading, empty and error states the same way.
- **One list component for every screen size.** `DataTable` takes the columns for desktop and an optional `renderCard(row)` for phones, and shares loading, empty, error, click and pagination handling between both views, so pages never build their own mobile layout.
- **Errors in one place.** The API answers with RFC 9457 `ProblemDetail`. `utils/apiError.js` turns it into a message, and per-field validation errors land under the matching form input.
- **Guards hide, the API decides.** `ProtectedRoute` and permission checks keep users away from screens they can't use; the backend still enforces every rule and answers 403/404 when needed.
- **Session handling.** The request interceptor sends the token only while it is valid; a 401 clears it and returns the user to the login page with a notice.
- **Strict linting.** Cyclomatic complexity ≤ 10, size limits per function and file, exhaustive hook dependencies, no `console`/`alert`, and no hard-coded colors outside the theme.

## Getting started

**Prerequisites:** Node.js 20.19+ or 22.12+ (required by Vite 8; [`.nvmrc`](.nvmrc) pins 22) and the [API](https://github.com/JhostinWiesner/finanzas-personales-api) running locally on port 8080.

```bash
npm install
cp .env.example .env   # VITE_API_URL=/finanzas-personales/rest (the dev server proxies it to :8080)
npm run dev            # http://localhost:5173/finanzas-personales-front/
```

| Script | What it does |
|--------|--------------|
| `npm run dev` | Development server |
| `npm run lint` | ESLint; fails on any error or warning |
| `npm run build` | Production build in `dist/` (uses `.env.production`) |
| `npm run preview` | Serves the production build locally |

### Demo accounts

The API's development profile seeds these accounts. All use the password `password123`.

| Email | Role |
|-------|------|
| `laura.perez@example.com` | User with sample accounts, transactions, debts and a shared savings plan |
| `mateo.rios@example.com` | Second user (shared plan participant) |
| `admin@example.com` | Administrator |
| `sin.permisos@example.com` | Active account without permissions |

## Deployment

The base path and the API URL are set at build time through environment variables. The Node version comes from [`.nvmrc`](.nvmrc).

### Render (Static Site)

| Setting | Value |
|---------|-------|
| Service type | Static Site, connected to the `main` branch with Auto-Deploy on |
| Build command | `npm ci && npm run build` |
| Publish directory | `dist` |
| Redirects/Rewrites | Source `/*`, destination `/index.html`, action **Rewrite**, so client-side routes survive a page refresh |

| Environment variable | Value | Purpose |
|----------------------|-------|---------|
| `BASE_PATH` | `/` | Serves the app from the site root |
| `VITE_API_URL` | `https://<api>.onrender.com/finanzas-personales/rest` | Absolute URL of the API (overrides `.env.production`) |
| `VITE_SERVER_WAKE` | `true` | Enables the cold start handling described below |

Do not set `NODE_VERSION` in Render: it would take precedence over `.nvmrc`.

Then, on the **API** web service, point these variables at the site:

| Variable | Value |
|----------|-------|
| `CORS_ALLOWED_ORIGINS` | `https://<site>.onrender.com` (origin only, no path) |
| `APP_WEB_URL` | `https://<site>.onrender.com/` |

#### Cold starts

On Render's free plan the API sleeps after 15 minutes without traffic and takes several minutes to wake up. With `VITE_SERVER_WAKE=true` the app pings the API as soon as it opens, tells the user the server is starting, retries for up to 6 minutes and reloads the data that failed in the meantime. Forms are never resubmitted automatically.

To try it locally, call the API directly (bypassing the dev proxy) and stop and start it while the app is open. In PowerShell:

```powershell
$env:VITE_SERVER_WAKE='true'
$env:VITE_API_URL='http://localhost:8080/finanzas-personales/rest'
npm run dev
```

### Tomcat (WAR)

Without `BASE_PATH` the app is served under `/finanzas-personales-front/`, which must match the WAR name.

```bash
npm run build
cp -r WEB-INF dist/
jar cf finanzas-personales-front.war -C dist .
```

`WEB-INF/web.xml` serves `index.html` for unknown paths so client-side routes survive a page refresh. When frontend and API share the same server, the relative `VITE_API_URL` in `.env.production` avoids CORS entirely.

## Development workflow

Features were built with **Spec-Driven Development** assisted by AI agents. [`AGENTS.md`](AGENTS.md) indexes the `.claude/` folder, which holds the project memory (product, architecture and conventions), the `specify → clarify → plan → tasks → implement` skills, and the spec, plan, task list and implementation report of every feature. Project documentation in `.claude/` is written in Spanish.

## Credits

Originally built as a team project for the *Computación en Internet 2* course at Universidad Icesi (Cali, Colombia):

| Name | GitHub | Main contributions |
|------|--------|--------------------|
| Jhostin Wiesner | [@JhostinWiesner](https://github.com/JhostinWiesner) | Foundation, session and route protection, profile, administration, deployment |
| Juan José Aponza | [@JuanJoe-18](https://github.com/JuanJoe-18) | Form and table components, accounts, categories, transactions, budgets |
| Daniel Nastul | [@XxcassianxX](https://github.com/XxcassianxX) | Data display components, debts, savings plans, dashboard and reports |
