import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import { AppError, ERRORS } from './shared/errors';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new AppError(ERRORS.missingAppRoot);
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);
