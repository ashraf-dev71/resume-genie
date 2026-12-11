import assert from 'node:assert';
import { blankCVData } from '../src/lib/documents';
import {
  WIZARD_STEPS, STEP_SECTIONS, stepComplete, wizardProgress, clampStep,
  isMostlyEmptyCV, PROFESSION_SAMPLES, applySummarySample,
  applyProfessionSample, addSkillChip, addBulletSuggestion,
} from '../src/lib/wizard';

let n = 0;
const ok = (cond: unknown, msg: string) => { assert.ok(cond, msg); n++; };

// Steps cover all editor sections exactly once (except design/download)
const sections = WIZARD_STEPS.flatMap((s) => STEP_SECTIONS[s]);
assert.deepStrictEqual([...sections].sort(),
  ['certifications', 'education', 'experience', 'languages', 'profile', 'projects', 'references', 'skills', 'summary']);
n++;

// Blank CV: nothing complete except design (template preset), mostly empty
const blank = blankCVData();
ok(isMostlyEmptyCV(blank), 'blank CV is mostly empty');
ok(!stepComplete('profile', blank), 'blank profile incomplete');
ok(!stepComplete('download', blank), 'blank download incomplete');
ok(wizardProgress(blank).pct < 30, 'blank progress low');

// Clamp
ok(clampStep(-5) === 0 && clampStep(99) === WIZARD_STEPS.length - 1 && clampStep(NaN) === 0, 'clampStep bounds');

// Samples: 6 professions, EN+BN summaries/skills/bullets present
ok(PROFESSION_SAMPLES.length === 10, '10 profession samples (incl. BD bank/garments/NGO/govt)');
for (const s of PROFESSION_SAMPLES) {
  ok(s.summaryEn.length > 50 && s.summaryBn.length > 50, `${s.id} summaries`);
  ok(s.skills.length >= 5 && s.bulletsEn.length >= 3 && s.bulletsBn.length >= 3, `${s.id} skills/bullets`);
}

// Apply profession sample to blank: fills summary/skills/title, not personal data
const teacher = PROFESSION_SAMPLES.find((s) => s.id === 'teacher')!;
const applied = applyProfessionSample(blank, teacher, 'en', false);
ok(applied !== null, 'sample applies to blank without confirm');
ok(applied!.summary === teacher.summaryEn, 'summary filled');
ok(applied!.skillCategories[0].skills.length === teacher.skills.length, 'skills filled');
ok(applied!.profile.jobTitle === teacher.jobTitleEn, 'job title filled when empty');
ok(applied!.profile.fullName === '', 'personal name untouched');
ok(stepComplete('summary', applied!) && stepComplete('skills', applied!), 'summary+skills complete after sample');
ok(!isMostlyEmptyCV(applied!), 'no longer mostly empty');

// Overwrite protection: filled CV needs confirm
ok(applyProfessionSample(applied!, teacher, 'bn', false) === null, 'overwrite blocked without confirm');
const confirmed = applyProfessionSample(applied!, teacher, 'bn', true);
ok(confirmed !== null && confirmed.summary === teacher.summaryBn, 'overwrite allowed with confirm (BN)');
const itSample = PROFESSION_SAMPLES.find((s) => s.id === 'it')!;
ok(applySummarySample(applied!, itSample, 'en', false) === null, 'summary overwrite blocked');
ok(applySummarySample(blank, teacher, 'bn', false)!.summary === teacher.summaryBn, 'summary sample on blank');

// Skill chips: add, no duplicate, category reuse
let d = addSkillChip(blank, 'Microsoft Excel', 'Computer');
ok(d.skillCategories.some((c) => c.skills.includes('Microsoft Excel')), 'skill chip added');
d = addSkillChip(d, 'microsoft excel', 'Computer');
ok(d.skillCategories.flatMap((c) => c.skills).filter((s) => s.toLowerCase() === 'microsoft excel').length === 1, 'no duplicate skill');

// Bullet suggestion: creates entry when none, appends, no duplicate
let e = addBulletSuggestion(blank, 'Did great work for 100+ customers');
ok(e.experiences.length === 1 && e.experiences[0].bullets[0].includes('100+'), 'bullet creates experience');
e = addBulletSuggestion(e, 'Did great work for 100+ customers');
ok(e.experiences[0].bullets.length === 1, 'no duplicate bullet');

// Complete CV progress high
const full = {
  ...applied!,
  profile: { ...applied!.profile, fullName: 'Test User', email: 'a@b.com', phone: '01', jobTitle: 'Teacher' },
  experiences: [{ id: 'e1', title: 'Teacher', company: 'School', location: '', startDate: '2020', endDate: 'Present', current: true, bullets: ['Taught 40 students'] }],
  educations: [{ id: 'ed1', institution: 'University', degree: 'BA', field: '', location: '', startDate: '', endDate: '', grade: '', bullets: [] }],
};
ok(stepComplete('profile', full) && stepComplete('experience', full) && stepComplete('education', full), 'full steps complete');
ok(stepComplete('download', full), 'download ready');
ok(wizardProgress(full).pct >= 70, 'full progress high');

console.log(`wizard.test: ${n}/${n} passed`);

// --- Curated templates + legacy fallback ---
import { CV_TEMPLATES, resolveTemplate } from '../src/data/templates';
ok(CV_TEMPLATES.length === 24, 'curated set is 24 templates');
ok(new Set(CV_TEMPLATES.map((t) => t.id)).size === 24, 'template ids unique');
ok(CV_TEMPLATES.every((t) => t.bestForEn && t.bestForBn), 'every template explains best-for EN/BN');
ok(CV_TEMPLATES.filter((t) => t.recommended).length >= 6, 'recommended present');
for (const cat of ['bangladesh', 'simple', 'professional', 'creative', 'student', 'academic']) {
  ok(CV_TEMPLATES.some((t) => t.category === cat), `category ${cat} present`);
}
ok(resolveTemplate('clean-professional').id === 'clean-professional', 'exact id resolves');
ok(resolveTemplate('corp-01').id === 'clean-professional', 'legacy corp falls back');
ok(resolveTemplate('design26-corp-03').id === 'clean-professional', 'legacy design26 corp falls back');
ok(resolveTemplate('crea-05').id === 'creative-portfolio', 'legacy creative falls back');
ok(resolveTemplate('it-02').id === 'modern-blue', 'legacy IT falls back');
ok(resolveTemplate('acad-01').id === 'academic-classic', 'legacy academic falls back');
ok(resolveTemplate('design26-acad-02').id === 'bangla-academic', 'legacy bangla academic falls back');
ok(resolveTemplate('totally-unknown').id === CV_TEMPLATES[0].id, 'unknown id falls back to default');
ok(resolveTemplate(undefined).id === CV_TEMPLATES[0].id, 'undefined id falls back');
console.log(`templates: 124 -> ${CV_TEMPLATES.length}, legacy fallback OK`);

// --- Curated ID + certificate templates + legacy fallback ---
import { ID_CARD_TEMPLATES, resolveIDTemplate } from '../src/data/idCardTemplates';
import { CERTIFICATE_TEMPLATES, resolveCertificateTemplate } from '../src/data/certificateTemplates';
ok(ID_CARD_TEMPLATES.length === 15, 'ID curated set is 15');
ok(CERTIFICATE_TEMPLATES.length === 15, 'certificate curated set is 15');
ok(new Set(ID_CARD_TEMPLATES.map((t) => t.id)).size === 15, 'ID ids unique');
ok(new Set(CERTIFICATE_TEMPLATES.map((t) => t.id)).size === 15, 'certificate ids unique');
ok(ID_CARD_TEMPLATES.every((t) => t.bestForEn && t.bestForBn && t.designType), 'ID best-for + designType present');
ok(CERTIFICATE_TEMPLATES.every((t) => t.bestForEn && t.bestForBn && t.layoutType && t.borderStyle && t.sealType), 'cert best-for + render fields present');
ok(resolveIDTemplate('sch-id-03').id === 'school-student', 'legacy school ID fallback');
ok(resolveIDTemplate('corp-id-01').id === 'employee-office', 'legacy corporate ID fallback');
ok(resolveIDTemplate('med-id-02').id === 'medical-staff', 'legacy medical ID fallback');
ok(resolveIDTemplate('unknown').id === ID_CARD_TEMPLATES[0].id, 'unknown ID fallback');
ok(resolveCertificateTemplate('acad-cert-01').id === 'academic-achievement', 'legacy academic cert fallback');
ok(resolveCertificateTemplate('course-cert-04').id === 'course-completion', 'legacy course cert fallback');
ok(resolveCertificateTemplate('sport-cert-01').id === 'sports-champion', 'legacy sports cert fallback');
ok(resolveCertificateTemplate(undefined).id === CERTIFICATE_TEMPLATES[0].id, 'undefined cert fallback');
console.log(`templates total: CV ${CV_TEMPLATES.length} + ID ${ID_CARD_TEMPLATES.length} + Cert ${CERTIFICATE_TEMPLATES.length} = ${CV_TEMPLATES.length + ID_CARD_TEMPLATES.length + CERTIFICATE_TEMPLATES.length}`);
