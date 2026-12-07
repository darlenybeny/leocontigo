export function registrarServiceWorker(): void {
  if (!import.meta.env.PROD) {
    return;
  }

  if (!('serviceWorker' in navigator)) {
    return;
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .catch((error: unknown) => {
        console.warn(
          'No se pudo registrar el Service Worker.',
          error
        );
      });
  });
}