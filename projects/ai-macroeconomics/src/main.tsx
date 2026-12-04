import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initFirebaseWhenIdle } from '@curiosities/firebase';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

initFirebaseWhenIdle();
