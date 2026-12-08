import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// `base` sale de BASE_PATH (en Render, `/`). Sin la variable debe coincidir con el nombre del WAR
// (finanzas-personales-front.war → /finanzas-personales-front/), igual en `npm run dev`:
// http://localhost:5173/finanzas-personales-front/
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/finanzas-personales-front/',
  // En desarrollo el API se pide por la misma URL del front (VITE_API_URL=/finanzas-personales/rest)
  // y Vite lo reenvía al backend. Así un túnel (cloudflared) solo necesita exponer el puerto 5173.
  server: {
    allowedHosts: ['.trycloudflare.com'],
    proxy: {
      // Con la barra final: sin ella también capturaría /finanzas-personales-front/.
      '/finanzas-personales/': {
        target: 'http://localhost:8080',
        // Sin Origin el backend no lo trata como CORS (la petición ya es del mismo origen).
        configure: (proxy) => proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin')),
      },
    },
  },
})
