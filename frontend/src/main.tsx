import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/foliante-tokens.css';
import './styles.css';

const container = document.getElementById('app');

if (!container) {
  throw new Error('No se encontro el elemento #app.');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
