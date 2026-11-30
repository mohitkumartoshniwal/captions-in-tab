import { useEffect, useRef, useState } from 'react';

export function useAppUpdate() {
  const [waiting, setWaiting] = useState<ServiceWorker>();
  const [updating, setUpdating] = useState(false);
  const requested = useRef(false);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const serviceWorker = navigator.serviceWorker;
    const events = new AbortController();
    const { signal } = events;

    serviceWorker.addEventListener(
      'controllerchange',
      () => {
        if (requested.current) window.location.reload();
      },
      { signal }
    );

    async function register() {
      try {
        const registration = await serviceWorker.register('/sw.js');
        if (signal.aborted) return;

        function watchInstall() {
          const worker = registration.installing;
          const check = () => {
            if (
              serviceWorker.controller &&
              (registration.waiting || worker?.state === 'installed')
            ) {
              setWaiting(registration.waiting ?? worker ?? undefined);
            }
          };
          worker?.addEventListener('statechange', check, { signal });
          check();
        }

        registration.addEventListener('updatefound', watchInstall, { signal });
        watchInstall();
      } catch {
        // The app remains usable online when service workers are unavailable.
      }
    }

    void register();
    return () => events.abort();
  }, []);

  function apply() {
    if (!waiting || requested.current) return;
    requested.current = true;
    setUpdating(true);
    waiting.postMessage({ type: 'SKIP_WAITING' });
  }

  return { available: Boolean(waiting), updating, apply };
}
