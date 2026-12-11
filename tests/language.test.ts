import assert from 'node:assert';
import { TRANSLATIONS } from '../src/data/i18n';
import { CV_TEMPLATES, applyTemplate, resolveTemplate } from '../src/data/templates';
import { ID_CARD_TEMPLATES } from '../src/data/idCardTemplates';
import { CERTIFICATE_TEMPLATES } from '../src/data/certificateTemplates';
import { blankCVData, mergeCVData, defaultCoverLetter, COVER_DEFAULTS, localizeCoverDate } from '../src/lib/documents';
import { personalDetailRows } from '../src/lib/bangladesh';
import { PROFESSION_SAMPLES, applyProfessionSample, translateSampleContent } from '../src/lib/wizard';
import { ROLE_SUGGESTIONS } from '../src/data/suggestions';
import { ID_LABELS, localizeBadgeText } from '../src/lib/idCardLabels';
import { CERT_LABELS, CERT_WORDING } from '../src/lib/certificateLabels';

let n = 0;
const ok = (cond: unknown, msg: string) => { assert.ok(cond, msg); n++; };
const hasBn = (s: string) => /[\u0980-\u09FF]/.test(s);
const hasLatinWord = (s: string) => /[A-Za-z]{3,}/.test(s);

// 1. CV heading/label dictionary: bn = Bangla everywhere, en = English
const bnHead = TRANSLATIONS.bn.cvHeadings;
const enHead = TRANSLATIONS.en.cvHeadings;
assert.deepStrictEqual(Object.keys(bnHead).sort(), Object.keys(enHead).sort());
n++;
for (const [key, value] of Object.entries(bnHead)) {
  ok(hasBn(value), `cvHeadings.bn.${key} is Bangla: ${value}`);
}
for (const [key, value] of Object.entries(enHead)) {
  ok(!hasBn(value), `cvHeadings.en.${key} has no Bangla: ${value}`);
}
// Personal-details / reference / declaration labels specifically
for (const key of ['personalDetails', 'references', 'declaration', 'declarationText', 'dateLabel', 'signature', 'mobile', 'email', 'relation', 'fullNamePlaceholder', 'jobTitlePlaceholder', 'present'] as const) {
  ok(hasBn(bnHead[key]) && !hasBn(enHead[key]), `label ${key} localized both ways`);
}
const blank = blankCVData();
blank.personalDetails = {
  fathersName: 'A', mothersName: 'B', dateOfBirth: '1 Jan 2000', nationality: 'Bangladeshi',
  religion: 'Islam', maritalStatus: 'Single', bloodGroup: 'B+', presentAddress: 'Dhaka',
  permanentAddress: 'Khulna', district: 'Dhaka', division: 'Dhaka',
};
for (const row of personalDetailRows(blank, 'bn')) ok(hasBn(row.label), `personal bn label ${row.label}`);
for (const row of personalDetailRows(blank, 'en')) ok(!hasBn(row.label), `personal en label ${row.label}`);

// 2. i18n parity: same keys EN/BN at every level
const keyPaths = (obj: unknown, prefix = ''): string[] => {
  if (!obj || typeof obj !== 'object') return [prefix];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
    keyPaths(v, prefix ? `${prefix}.${k}` : k));
};
assert.deepStrictEqual(keyPaths(TRANSLATIONS.en).sort(), keyPaths(TRANSLATIONS.bn).sort());
n++;

// 3. Template-apply language is deterministic (no sticky previous language)
const banglaCv = resolveTemplate('bangla-cv');
const banglaAcademic = resolveTemplate('bangla-academic');
const bdjobs = resolveTemplate('bdjobs-professional');
ok(applyTemplate(blank, banglaCv).outputLanguage === 'bn', 'বাংলা সিভি sets bn');
ok(applyTemplate(blank, banglaCv).fontFamily === 'bengali', 'বাংলা সিভি sets Bengali font');
ok(applyTemplate(blank, banglaAcademic).outputLanguage === 'bn', 'বাংলা অ্যাকাডেমিক sets bn');
const afterBangla = applyTemplate(blank, banglaCv);
ok(applyTemplate(afterBangla, bdjobs).outputLanguage === 'en', 'English template resets to en (no sticky Bangla)');
for (const tpl of CV_TEMPLATES) {
  const applied = applyTemplate(afterBangla, tpl);
  ok(applied.outputLanguage === (tpl.outputLanguage ?? 'en'), `${tpl.id} deterministic language`);
  ok(Boolean(tpl.nameBn) && hasBn(tpl.nameBn!), `${tpl.id} has Bangla name`);
  ok(Boolean(tpl.descriptionBn) && hasBn(tpl.descriptionBn!), `${tpl.id} has Bangla description`);
  ok(Boolean(tpl.bestForEn) && Boolean(tpl.bestForBn), `${tpl.id} best-for EN/BN`);
}

// 4. Old saved CVs: outputLanguage defaults sensibly
ok(mergeCVData({} as never).outputLanguage === 'en', 'old CV defaults en');
ok(mergeCVData({ selectedTemplateId: 'bangla-cv' } as never).outputLanguage === 'bn', 'old bangla-cv defaults bn');
ok(mergeCVData({ outputLanguage: 'bn' } as never).outputLanguage === 'bn', 'saved bn kept');
ok(mergeCVData({ outputLanguage: 'xx' } as never).outputLanguage === 'en', 'invalid language falls back en');

// 5. Samples follow CV language; untouched sample translates, edits never
const teacher = PROFESSION_SAMPLES.find((s) => s.id === 'teacher')!;
const bnSample = applyProfessionSample(blankCVData(), teacher, 'bn', false)!;
ok(bnSample.summary === teacher.summaryBn && hasBn(bnSample.summary), 'bn sample summary is Bangla');
ok(bnSample.skillCategories[0].categoryName === 'প্রধান দক্ষতা', 'bn sample skill category Bangla');
const enSample = applyProfessionSample(blankCVData(), teacher, 'en', false)!;
ok(enSample.summary === teacher.summaryEn && !hasBn(enSample.summary), 'en sample summary English');
const translated = translateSampleContent(bnSample, 'en');
ok(translated !== null && translated.summary === teacher.summaryEn, 'untouched bn sample translates to en');
const edited = { ...bnSample, summary: `${bnSample.summary} আমার নিজের লেখা।` };
ok(translateSampleContent(edited, 'en') === null || translateSampleContent(edited, 'en')!.summary === edited.summary,
  'user-edited summary never overwritten');
for (const s of PROFESSION_SAMPLES) {
  ok(hasBn(s.summaryBn) && !hasBn(s.summaryEn), `${s.id} summaries single-language`);
  ok(s.bulletsBn.every(hasBn) && s.bulletsEn.every((b) => !hasBn(b)), `${s.id} bullets single-language`);
  ok(hasBn(s.labelBn) && !hasBn(s.labelEn), `${s.id} labels single-language`);
}
for (const r of ROLE_SUGGESTIONS) {
  ok(hasBn(r.titleBn) && !hasBn(r.title), `${r.roleId} title EN/BN`);
  ok(hasBn(r.categoryBn) && !hasBn(r.category), `${r.roleId} category EN/BN`);
  ok(r.summaries.every((x) => hasBn(x.bn) && !hasBn(x.en)), `${r.roleId} summaries EN/BN`);
  ok(r.bulletPoints.every((x) => hasBn(x.bn) && !hasBn(x.en)), `${r.roleId} bullets EN/BN`);
}

// 6. Cover letter defaults + date localization
const bnCover = defaultCoverLetter(undefined, 'bn');
ok(bnCover.outputLanguage === 'bn' && hasBn(bnCover.greeting) && hasBn(bnCover.body) && hasBn(bnCover.closing), 'bn cover defaults Bangla');
ok(hasBn(bnCover.date), 'bn cover date Bangla');
const enCover = defaultCoverLetter(undefined, 'en');
ok(!hasBn(enCover.greeting + enCover.body + enCover.closing + enCover.date), 'en cover defaults English');
ok(localizeCoverDate('12 December 2026', 'bn') === '১২ ডিসেম্বর ২০২৬', 'date en->bn');
ok(localizeCoverDate('১২ ডিসেম্বর ২০২৬', 'en') === '12 December 2026', 'date bn->en');
ok(hasBn(COVER_DEFAULTS.bn.recipientName) && !hasBn(COVER_DEFAULTS.en.recipientName), 'cover recipient EN/BN');

// 7. ID card labels + badge localization + template names
assert.deepStrictEqual(Object.keys(ID_LABELS.en).sort(), Object.keys(ID_LABELS.bn).sort());
n++;
for (const [key, value] of Object.entries(ID_LABELS.bn)) {
  const text = typeof value === 'function' ? value('ঢাকা কলেজ') : value;
  ok(hasBn(text), `idLabels.bn.${key} Bangla`);
}
for (const [key, value] of Object.entries(ID_LABELS.en)) {
  const text = typeof value === 'function' ? value('Dhaka College') : value;
  ok(!hasBn(text), `idLabels.en.${key} no Bangla`);
}
ok(localizeBadgeText('STUDENT', 'bn') === 'ছাত্র', 'badge en->bn');
ok(localizeBadgeText('পরিচয়পত্র', 'en') === 'IDENTITY CARD', 'badge bn->en');
ok(localizeBadgeText('My Custom Badge', 'bn') === 'My Custom Badge', 'custom badge untouched');
for (const tpl of ID_CARD_TEMPLATES) {
  ok(Boolean(tpl.nameBn) && hasBn(tpl.nameBn!), `${tpl.id} Bangla name`);
  ok(Boolean(tpl.descriptionBn) && hasBn(tpl.descriptionBn!), `${tpl.id} Bangla description`);
}
ok(ID_CARD_TEMPLATES.find((t) => t.id === 'bangla-id-bd')!.outputLanguage === 'bn', 'বাংলা আইডি কার্ড sets bn');

// 8. Certificate labels + wording + template names
assert.deepStrictEqual(Object.keys(CERT_LABELS.en).sort(), Object.keys(CERT_LABELS.bn).sort());
n++;
for (const [key, value] of Object.entries(CERT_LABELS.bn)) ok(hasBn(value), `certLabels.bn.${key} Bangla`);
for (const [key, value] of Object.entries(CERT_LABELS.en)) ok(!hasBn(value), `certLabels.en.${key} no Bangla`);
for (const w of CERT_WORDING) {
  ok(w.lang === 'bn' ? hasBn(w.title + w.text) : !hasBn(w.title + w.text), `wording ${w.id} single-language`);
  ok(hasBn(w.labelBn) && !hasBn(w.labelEn), `wording ${w.id} labels`);
}
ok(CERT_WORDING.some((w) => w.lang === 'bn') && CERT_WORDING.some((w) => w.lang === 'en'), 'wording both languages');
for (const tpl of CERTIFICATE_TEMPLATES) {
  ok(Boolean(tpl.nameBn) && hasBn(tpl.nameBn!), `${tpl.id} Bangla name`);
  ok(Boolean(tpl.descriptionBn) && hasBn(tpl.descriptionBn!), `${tpl.id} Bangla description`);
}
ok(CERTIFICATE_TEMPLATES.find((t) => t.id === 'bangla-certificate')!.outputLanguage === 'bn', 'বাংলা সার্টিফিকেট sets bn');
ok(!hasLatinWord('মেধা সনদপত্র'), 'sanity: latin detector');

console.log(`language.test: ${n} checks passed`);

// --- Regression: Bangla CV personal VALUES are Bangla, not just labels ---
import { EMPTY_PERSONAL_DETAILS } from '../src/lib/bangladesh';
const pdBlank = blankCVData();
pdBlank.showPersonalDetails = true;
pdBlank.personalDetails = { ...EMPTY_PERSONAL_DETAILS, nationality: 'Bangladeshi',
  maritalStatus: 'Married', religion: 'Islam', district: 'Dhaka', division: 'Dhaka' };
for (const row of personalDetailRows(pdBlank, 'bn')) {
  ok(hasBn(row.value), `personal bn value is Bangla: ${row.label}=${row.value}`);
}
console.log(`language regression: ${n} checks total`);
