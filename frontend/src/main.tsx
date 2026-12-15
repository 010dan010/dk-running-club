import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

// Optional Cloudflare Web Analytics beacon (if not using Cloudflare automatic proxy injection)
const cfToken = import.meta.env.VITE_CLOUDFLARE_ANALYTICS_TOKEN as string | undefined;
if (cfToken && cfToken.trim()) {
  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: cfToken.trim() }));
  document.head.appendChild(script);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
