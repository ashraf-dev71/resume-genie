import * as fs from 'fs';
import * as path from 'path';
let n = 0;
const ok = (c: boolean, m: string) => { if (!c) throw new Error(m); n++; };
const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), 'utf8');
// Genie Spark R exact geometry everywhere
const mark = ['cx="32" cy="32" r="30" fill="#0a1128"', 'r="28"', 'M22 44V20h11a8 8 0 010 16h-6l9 8', 'M45 14l1.5 4 4 1.5-4 1.5L45 25l-1.5-4-4-1.5 4-1.5z', '#d4af37', '#f6e27a'];
for (const f of ['public/favicon.svg', 'src/components/Logo.tsx', 'public/og-image.svg'])
  for (const t of mark) ok(read(f).includes(t), `${f} has ${t}`);
for (const f of ['src/components/Navbar.tsx', 'src/components/HeroWelcome.tsx', 'src/components/ErrorBoundary.tsx', 'src/App.tsx'])
  ok(read(f).includes('<Logo'), `${f} uses Logo`);
ok(!read('src/components/Navbar.tsx').includes('rg-logo'), 'navbar old R tile gone');
ok(read('public/manifest.webmanifest').includes('icon-maskable.svg'), 'manifest maskable icon');
ok(read('index.html').includes('apple-touch-icon.svg'), 'apple touch icon');
ok(read('README.md').includes('public/favicon.svg'), 'README logo header');
ok(read('public/404.html').includes('/favicon.svg'), '404 logo');
ok(JSON.parse(read('package.json')).version === '4.3.1', 'version 4.3.1');
console.log(`logo.test: ${n} checks passed`);
