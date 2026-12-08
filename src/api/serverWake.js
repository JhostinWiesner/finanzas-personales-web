import { api } from './axiosClient';

/**
 * Arranque en frío del backend (plan gratis de Render: se duerme tras 15 min sin tráfico).
 * Responsable: Jhostin (Persona A)
 *
 * Guarda fuera de React el estado del calentamiento:
 *   up → checking (ping en curso) → waking (más de 3 s, se avisa) → ready (4 s) → up
 *   waking → failed (6 min sin respuesta) → checking con «Reintentar»
 *
 * - Solo funciona con `VITE_SERVER_WAKE=true`. Apagado no registra interceptores y el estado queda en `up`.
 * - Toda petición pasa por aquí: si hace 15 min que el API no responde, vuelve a calentar.
 * - Un fallo sin respuesta útil durante el calentamiento se marca con `error.failedWhileWaking`:
 *   `utils/apiError` cambia el mensaje y `useFetch` mantiene la carga en espera y la repite.
 * - Si el ciclo se rinde, esos errores se marcan con `error.wakeGaveUp` y vuelven a su mensaje habitual.
 */
const ENABLED = import.meta.env.VITE_SERVER_WAKE === 'true';
const PING_URL = '/public/currencies';
const PING_TIMEOUT = 60 * 1000;
const NOTICE_DELAY = 3 * 1000;
const GIVE_UP_AFTER = 6 * 60 * 1000;
const READY_DURATION = 4 * 1000;
const IDLE_LIMIT = 15 * 60 * 1000;
const RETRY_DELAYS = [5000, 10000, 20000];
const MAX_RETRY_DELAY = 30000;
const GATEWAY_ERRORS = [502, 503, 504];

const listeners = new Set();
let status = 'up';
let lastResponseAt = 0;
let cycle = 0; // Los pings de un ciclo anterior se ignoran.
let timers = [];
let markedErrors = []; // Fallos del ciclo en curso.

const isInProgress = () => status === 'checking' || status === 'waking';
const isServerUp = () => status === 'up' || status === 'ready';

function setStatus(next) {
  status = next;
  listeners.forEach((listener) => listener());
}

function schedule(callback, delay) {
  timers.push(setTimeout(callback, delay));
}

function endCycle() {
  cycle += 1;
  timers.forEach(clearTimeout);
  timers = [];
}

async function ping(current, attempt) {
  try {
    await api.get(PING_URL, { timeout: PING_TIMEOUT });
  } catch {
    // Si hubo una respuesta útil, el interceptor ya terminó el ciclo.
    if (current === cycle) {
      schedule(() => ping(current, attempt + 1), RETRY_DELAYS[attempt] ?? MAX_RETRY_DELAY);
    }
  }
}

function giveUp() {
  endCycle();
  markedErrors.forEach((error) => {
    error.wakeGaveUp = true;
  });
  markedErrors = [];
  setStatus('failed');
}

function startCycle() {
  endCycle();
  // El estado cambia antes del ping: su propio interceptor ya no inicia otro ciclo.
  setStatus('checking');
  schedule(() => setStatus('waking'), NOTICE_DELAY);
  schedule(giveUp, GIVE_UP_AFTER);
  ping(cycle, 0);
}

function markAlive() {
  lastResponseAt = Date.now();
  markedErrors = [];
  if (status === 'checking') {
    endCycle();
    setStatus('up');
  } else if (status === 'waking' || status === 'failed') {
    endCycle();
    setStatus('ready');
    schedule(() => setStatus('up'), READY_DURATION);
  }
}

export function subscribeServerWake(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getServerWakeStatus() {
  return status;
}

export function hasWakeGivenUp() {
  return status === 'failed';
}

export function ensureServerAwake() {
  const idle = Date.now() - lastResponseAt >= IDLE_LIMIT;
  if (ENABLED && idle && isServerUp()) {
    startCycle();
  }
}

export function retryServerWake() {
  if (ENABLED) {
    startCycle();
  }
}

/** Ejecuta `callback` una sola vez cuando el servidor responda. Devuelve la función que lo cancela. */
export function onServerReady(callback) {
  let pending = true;
  let unsubscribe = null;
  const run = () => {
    if (pending && isServerUp()) {
      pending = false;
      unsubscribe();
      callback();
    }
  };
  unsubscribe = subscribeServerWake(run);
  queueMicrotask(run);
  return () => {
    pending = false;
    unsubscribe();
  };
}

if (ENABLED) {
  api.interceptors.request.use((config) => {
    ensureServerAwake();
    return config;
  });

  api.interceptors.response.use(
    (response) => {
      markAlive();
      return response;
    },
    (error) => {
      if (error.response && !GATEWAY_ERRORS.includes(error.response.status)) {
        markAlive();
      } else if (error.code !== 'ERR_CANCELED' && isInProgress()) {
        error.failedWhileWaking = true;
        markedErrors.push(error);
      }
      return Promise.reject(error);
    },
  );
}
