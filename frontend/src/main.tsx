import { StrictMode } from 'react';
import { applyTheme, getStoredPreference } from './theme/theme';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/tokens.css';
import './styles.css';

const container = document.getElementById('app');

applyTheme(getStoredPreference());

if (!container) {
  throw new Error('No se encontro el elemento #app.');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
