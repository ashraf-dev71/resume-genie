import * as fs from 'fs';
import * as path from 'path';
let n = 0;
const ok = (c: boolean, m: string) => { if (!c) throw new Error(m); n++; };
const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), 'utf8');
const css = read('src/index.css');
for (const t of ['#0a1128', '#101a3a', '#1a1033', '#d4af37', '#f6e27a', '#f5f0e1', 'pointer-events:none', '.rg-gold-text', '.rg-eyebrow'])
  ok(css.includes(t), `grand token ${t}`);
const hero = read('src/components/HeroWelcome.tsx');
for (const t of ['PREMIUM CV STUDIO', 'Your career,', 'beautifully presented.', 'Create My CV', 'CV_TEMPLATES.length', 'ID_CARD_TEMPLATES.length', 'CERTIFICATE_TEMPLATES.length'])
  ok(hero.includes(t), `hero ${t}`);
ok(!hero.includes('ATS\n') && !/>\s*92\s*</.test(hero), 'no fake ATS 92 in hero');
const chrome = ['src/App.tsx', 'src/components/Navbar.tsx', 'src/components/Dashboard.tsx', 'index.html', 'public/favicon.svg', 'public/og-image.svg', 'public/manifest.webmanifest'];
for (const f of chrome) {
  const s = read(f);
  for (const bad of ['#2383e2', '#37352f', '#e9e9e7', '#f7f7f5', 'Notion', 'bdhyperashraf71'])
    ok(!s.includes(bad), `${f} has no ${bad}`);
}
ok(read('CNAME').includes('resume-genie.ashraf-dev71.tech'), 'CNAME new domain');
ok(JSON.parse(read('package.json')).version === '4.3.0', 'version 4.3.0');
console.log(`grand.test: ${n} checks passed`);
