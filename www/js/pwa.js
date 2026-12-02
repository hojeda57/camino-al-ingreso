/* Registro del service worker solo cuando se sirve por http(s) (GitHub Pages). En la app de Windows/Android no hace falta. */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/localhost|capacitor/.test(location.hostname)) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
