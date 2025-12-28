import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const removeLoader = () => {
  const loader = document.getElementById('initial-loader');
  if (loader) {
    loader.style.display = 'none';
  }
};

removeLoader();

window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
  removeLoader();
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  removeLoader();
});

const root = document.getElementById('root');

if (root) {
  try {
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
    removeLoader();
  } catch (error) {
    console.error('Failed to mount React app:', error);
    removeLoader();
    root.innerHTML = '<div style="padding: 20px; text-align: center; font-family: sans-serif;"><h1>Unable to load app</h1><p>Please refresh the page or clear your browser cache.</p><button onclick="location.reload()" style="margin-top: 16px; background: #D01012; color: white; padding: 12px 24px; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">Refresh Page</button></div>';
  }
}

setTimeout(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach(reg => reg.unregister());
    }).catch(() => {});
  }

  if ('caches' in window) {
    caches.keys().then((names) => {
      names.forEach(name => caches.delete(name));
    }).catch(() => {});
  }
}, 2000);
