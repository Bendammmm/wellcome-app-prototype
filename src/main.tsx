import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { UrlSyncBridge, hydrateStoreFromUrl } from './router/useUrlSync';

hydrateStoreFromUrl();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UrlSyncBridge />
    <App />
  </StrictMode>
);
