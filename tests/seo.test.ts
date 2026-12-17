import * as fs from 'fs';
import * as path from 'path';
let n = 0;
const ok = (c: boolean, m: string) => { if (!c) throw new Error(m); n++; };
const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), 'utf8');
const html = read('index.html');
for (const t of ['Free CV Maker for Bangladesh','54 templates (24 CV, 15 ID, 15 certificate)','rel="canonical" href="https://resume-genie.ashraf-dev71.tech/"','max-image-preview:large','og:image:alt','twitter:card','"@type": "WebApplication"','favicon.svg','<h1>ResumeGenie','#/cv','#/id-card','#/certificate'])
  ok(html.includes(t), `index SEO ${t}`);
ok(!html.includes('aggregateRating') && !html.includes('"review"'), 'no fake ratings');
for (const f of ['index.html','public/robots.txt','public/sitemap.xml','public/llms.txt','public/manifest.webmanifest']) {
  const s = read(f).toLowerCase();
  ok(!s.includes('cover letter') && !s.includes('skill badge'), `${f} no removed-tool SEO`);
}
ok(read('public/robots.txt').includes('Sitemap: https://resume-genie.ashraf-dev71.tech/sitemap.xml'), 'robots sitemap');
ok(read('public/sitemap.xml').includes('<lastmod>2026-12-17</lastmod>'), 'sitemap lastmod');
ok(read('public/llms.txt').includes('54 templates total'), 'llms facts');
console.log(`seo.test: ${n} checks passed`);
