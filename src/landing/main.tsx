import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { LandingPage } from './LandingPage.js';

// In dist/, Studio is ./index.html and Landing is ./landing.html.
// On GitHub Pages (docs/), Landing is ./index.html and Studio is ./studio.html.
const isLandingAtRoot =
  typeof window !== 'undefined' &&
  !window.location.pathname.endsWith('landing.html');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LandingPage webAppHref={isLandingAtRoot ? './studio.html' : './index.html'} />
  </StrictMode>,
);
