import assert from 'node:assert';
import { parseRoute, isKnownRoute, routeForTab, pageTitle, TAB_ROUTES } from '../src/lib/router';

let passed = 0;
const check = (name: string, fn: () => void) => { fn(); passed++; console.log('ok -', name); };

check('empty and root hash go to dashboard', () => {
  assert.equal(parseRoute(''), 'dashboard');
  assert.equal(parseRoute('#'), 'dashboard');
  assert.equal(parseRoute('#/'), 'dashboard');
  assert.equal(parseRoute('#/dashboard'), 'dashboard');
});

check('each feature has its own page route', () => {
  assert.equal(parseRoute('#/cv'), 'cv-builder');
  assert.equal(parseRoute('#/cover-letter'), 'cover-letter');
  assert.equal(parseRoute('#/id-card'), 'id-creator');
  assert.equal(parseRoute('#/certificate'), 'certificate-maker');
  assert.equal(parseRoute('#/badges'), 'skill-badges');
});

check('aliases, trailing slash, query and case are tolerated', () => {
  assert.equal(parseRoute('#/cv-builder'), 'cv-builder');
  assert.equal(parseRoute('#/id-creator/'), 'id-creator');
  assert.equal(parseRoute('#/CV?x=1'), 'cv-builder');
});

check('unknown hash falls back to dashboard', () => {
  assert.equal(parseRoute('#/nope'), 'dashboard');
  assert.equal(parseRoute('#workspace'), 'dashboard');
  assert.equal(isKnownRoute('#/nope'), false);
  assert.equal(isKnownRoute('#/cv'), true);
  assert.equal(isKnownRoute(''), true);
});

check('routeForTab round-trips every page', () => {
  for (const [tab, route] of Object.entries(TAB_ROUTES)) {
    assert.equal(parseRoute(route), tab);
    assert.equal(routeForTab(tab as keyof typeof TAB_ROUTES), route);
  }
});

check('page titles are bilingual', () => {
  assert.match(pageTitle('cv-builder', 'en'), /CV Builder · ResumeGenie/);
  assert.match(pageTitle('cv-builder', 'bn'), /সিভি/);
});

console.log(`\n${passed} router checks passed`);
