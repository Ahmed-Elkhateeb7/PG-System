import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

function collectPageAssetUrls(): string[] {
  const urls = new Set<string>();
  document
    .querySelectorAll<HTMLScriptElement>('script[src]')
    .forEach((el) => {
      if (el.src) urls.add(el.src);
    });
  document
    .querySelectorAll<HTMLLinkElement>(
      'link[rel="stylesheet"][href], link[rel="modulepreload"][href]',
    )
    .forEach((el) => {
      if (el.href) urls.add(el.href);
    });
  return Array.from(urls);
}

function sendAssetsToWorker(worker: ServiceWorker | null | undefined) {
  if (!worker) return;
  const urls = collectPageAssetUrls();
  if (urls.length > 0) {
    worker.postMessage({type: 'CACHE_URLS', urls});
  }
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', {scope: '/'})
      .then((registration) => {
        sendAssetsToWorker(registration.active || navigator.serviceWorker.controller);

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'activated') {
              sendAssetsToWorker(installing);
            }
          });
        });

        navigator.serviceWorker.ready.then((readyReg) => {
          sendAssetsToWorker(readyReg.active);
        });
      })
      .catch(() => {
        // Service worker registration failed silently
      });
  });
}
