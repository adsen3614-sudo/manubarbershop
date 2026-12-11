import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource/bebas-neue/400.css';
import './styles/index.css';
import App from './App';
import { BUSINESS } from './config/business';

document.title = `${BUSINESS.name} · Reserva tu cita`;

if ('startViewTransition' in document) {
  document.documentElement.classList.add('has-view-transitions');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
