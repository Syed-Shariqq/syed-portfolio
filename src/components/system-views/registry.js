import { lazy } from 'react';

export const systemViewLoaders = {
  failover: () => import('./FailoverView'),
  scraper: () => import('./ScraperView'),
};

export function createSystemView(id) {
  const loader = systemViewLoaders[id];
  return loader ? lazy(loader) : null;
}
