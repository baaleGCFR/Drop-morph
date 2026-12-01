import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';
import { AppProvider } from './context/AppContext';
import { allRoutes, getHead, renderHeadTags } from './lib/seo';
import { SITE } from './config/site';

export function render(url: string) {
  const html = renderToString(
    <StrictMode>
      <AppProvider>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </AppProvider>
    </StrictMode>
  );
  return { html, head: renderHeadTags(getHead(url)) };
}

export { allRoutes, SITE };
