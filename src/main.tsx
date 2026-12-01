import '@fontsource-variable/inter';
import './index.css';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import App from './App';
import { AppProvider } from './context/AppContext';

declare const __HASH_ROUTER__: boolean;
const Router = __HASH_ROUTER__ ? HashRouter : BrowserRouter;

const tree = (
  <StrictMode>
    <AppProvider>
      <Router>
        <App />
      </Router>
    </AppProvider>
  </StrictMode>
);

const root = document.getElementById('root')!;
// Prerendered pages are hydrated; the dev server and preview build render fresh.
if (root.firstElementChild) hydrateRoot(root, tree);
else createRoot(root).render(tree);
