import type { AppTab, Language } from '../types';

/**
 * Hash routing for GitHub Pages static hosting.
 * Each feature is its own page with a shareable deep link, e.g. #/cv.
 * Hash routes need no server rewrites, so direct loads and refreshes work.
 */
export const TAB_ROUTES: Record<AppTab, string> = {
  dashboard: '#/dashboard',
  'cv-builder': '#/cv',
  'id-creator': '#/id-card',
  'certificate-maker': '#/certificate',
};

const ROUTE_TABS: Record<string, AppTab> = {
  '': 'dashboard',
  '/': 'dashboard',
  '/dashboard': 'dashboard',
  '/cv': 'cv-builder',
  '/cv-builder': 'cv-builder',
  '/id-card': 'id-creator',
  '/id-creator': 'id-creator',
  '/certificate': 'certificate-maker',
  '/certificate-maker': 'certificate-maker',
};

/** Parse a location.hash value into a page. Unknown hashes fall back to dashboard. */
export function parseRoute(hash: string): AppTab {
  const path = (hash || '').replace(/^#/, '').split('?')[0].replace(/\/+$/, '') || '/';
  return ROUTE_TABS[path.toLowerCase()] ?? 'dashboard';
}

export function isKnownRoute(hash: string): boolean {
  const path = (hash || '').replace(/^#/, '').split('?')[0].replace(/\/+$/, '') || '/';
  return path.toLowerCase() in ROUTE_TABS;
}

export function routeForTab(tab: AppTab): string {
  return TAB_ROUTES[tab];
}

export const PAGE_TITLES: Record<AppTab, Record<Language, string>> = {
  dashboard: { en: 'My Documents', bn: 'আমার ডকুমেন্ট' },
  'cv-builder': { en: 'CV Builder', bn: 'সিভি মেকার' },
  'id-creator': { en: 'ID Card Creator', bn: 'আইডি কার্ড ক্রিয়েটর' },
  'certificate-maker': { en: 'Certificate Maker', bn: 'সার্টিফিকেট মেকার' },
};

export function pageTitle(tab: AppTab, lang: Language): string {
  return `${PAGE_TITLES[tab][lang]} · ResumeGenie`;
}
