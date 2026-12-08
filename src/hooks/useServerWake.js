import { useEffect, useSyncExternalStore } from 'react';

import {
  ensureServerAwake, getServerWakeStatus, retryServerWake, subscribeServerWake,
} from '../api/serverWake';

/**
 * Estado del calentamiento del backend (`api/serverWake`) y lo inicia al montar. Lo usan los dos layouts.
 * Responsable: Jhostin (Persona A)
 *
 * Devuelve `{ status, retry }`; `status`: `up` | `checking` | `waking` | `ready` | `failed`.
 */
export default function useServerWake() {
  const status = useSyncExternalStore(subscribeServerWake, getServerWakeStatus);

  useEffect(() => {
    ensureServerAwake();
  }, []);

  return { status, retry: retryServerWake };
}
