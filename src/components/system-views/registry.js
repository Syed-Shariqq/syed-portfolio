import { lazy } from 'react';

export const systemViews = {
  failover: lazy(() => import('./FailoverView')),
  scraper: lazy(() => import('./ScraperView')),
};
