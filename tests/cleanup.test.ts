import * as fs from 'fs';
import * as path from 'path';
let n = 0;
const ok = (c: boolean, m: string) => { if (!c) throw new Error(m); n++; };
const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), 'utf8');
// v4.3: only CV + ID Card + Certificate (+ dashboard). No Badges/Cover Letter UI.
const ui = ['src/App.tsx', 'src/components/Navbar.tsx', 'src/components/Dashboard.tsx',
  'src/components/HeroWelcome.tsx', 'src/lib/router.ts', 'src/data/i18n.ts',
  'index.html', 'public/llms.txt', 'public/sitemap.xml'];
for (const f of ui) {
  const s = read(f);
  ok(!/cover-letter|Cover Letter|কভার লেটার/.test(s), `${f}: no cover letter UI/route`);
  ok(!/skill-badges|Skill Badges|স্কিল ব্যাজ|#\/badges/.test(s), `${f}: no skill badges UI/route`);
}
for (const f of ['src/components/SkillBadges/SkillBadgesManager.tsx', 'src/components/CoverLetter/CoverLetterBuilder.tsx'])
  ok(read(f).includes('Removed in v4.3.0') && read(f).length < 300, `${f} stubbed`);
const app = read('src/App.tsx');
ok(!app.includes('resumegenie_badges_data_v1') && !app.includes('COVER_LIBRARY_KEY'), 'app does not touch removed-tool storage keys (user data left untouched)');
ok(app.includes("'cv-builder'") && app.includes("'id-creator'") && app.includes("'certificate-maker'"), 'CV/ID/Certificate tabs kept');
// Main/default language English; বাংলা selectable, saved choice respected.
ok(app.includes("return 'en'; // main/default language is English"), 'first visit defaults to English');
ok(!app.includes("navigator.language?.toLowerCase().startsWith('bn')"), 'browser language no longer overrides default');
ok(app.includes("if (saved === 'bn' || saved === 'en') return saved;"), 'saved language choice respected');
const nav = read('src/components/Navbar.tsx');
ok(nav.includes('Website: বাংলা') && nav.includes('ওয়েবসাইট: English'), 'Bangla/English toggle visible in navbar');
ok(JSON.parse(read('package.json')).version === '4.3.1', 'version 4.3.1');
console.log(`cleanup.test: ${n} checks passed`);
