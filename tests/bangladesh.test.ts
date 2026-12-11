import assert from 'node:assert';
import { blankCVData, mergeCVData } from '../src/lib/documents';
import {
  BD_DISTRICTS, BD_DIVISIONS, BD_EDUCATION_PRESETS,
  personalDetailRows, bdPhoneHint, EMPTY_PERSONAL_DETAILS,
} from '../src/lib/bangladesh';
import { CV_TEMPLATES, resolveTemplate, applyTemplate } from '../src/data/templates';
import { ID_CARD_TEMPLATES, resolveIDTemplate } from '../src/data/idCardTemplates';
import { CERTIFICATE_TEMPLATES, resolveCertificateTemplate } from '../src/data/certificateTemplates';
import { TRANSLATIONS } from '../src/data/i18n';

let n = 0;
const ok = (cond: unknown, msg: string) => { assert.ok(cond, msg); n++; };

// Districts/divisions complete
ok(BD_DISTRICTS.length === 64, '64 districts');
ok(new Set(BD_DISTRICTS.map((d) => d.en)).size === 64, 'district names unique');
ok(BD_DISTRICTS.every((d) => d.bn.length > 0), 'district Bangla names present');
ok(BD_DIVISIONS.length === 8, '8 divisions');

// Old saved CV (no BD fields) loads with safe defaults, data kept
const old = mergeCVData({ profile: { fullName: 'Old User' }, summary: 'kept' } as never);
ok(old.profile.fullName === 'Old User' && old.summary === 'kept', 'old CV data kept');
ok(old.personalDetails?.nationality === 'Bangladeshi', 'personal defaults merged');
ok(Array.isArray(old.references) && old.references.length === 0, 'references default empty');
ok(old.showPersonalDetails === false, 'old CV personal block hidden by default');

// Blank CV: BD fields empty except nationality, block shown for new BD users
const blank = blankCVData();
ok(blank.personalDetails?.fathersName === '' && blank.personalDetails?.nationality === 'Bangladeshi', 'blank personal details');
ok(blank.showPersonalDetails === true && blank.showDeclaration === true, 'blank BD defaults on');
ok((blank.references || []).length === 0, 'blank references empty');

// Personal rows: filled only, hidden when toggled off, Bangla labels
const withPd = {
  ...blank,
  personalDetails: { ...EMPTY_PERSONAL_DETAILS, fathersName: 'Md. Karim', district: 'Cumilla', religion: '' },
};
const rows = personalDetailRows(withPd, 'en');
ok(rows.length === 3, 'only filled rows (father, nationality, district)');
ok(rows[0].label === "Father's Name", 'EN label');
ok(!rows.some((r) => r.label === 'Religion'), 'empty religion hidden (optional)');
ok(personalDetailRows({ ...withPd, showPersonalDetails: false }, 'en').length === 0, 'toggle hides block');
ok(personalDetailRows(withPd, 'bn')[0].label === 'পিতার নাম', 'BN label');

// Phone hint gentle
ok(bdPhoneHint('01712-345678', 'en') === null, 'valid local mobile');
ok(bdPhoneHint('+880 1712-345678', 'en') === null, 'valid +880 mobile');
ok(bdPhoneHint('', 'en') === null, 'empty phone no hint');
ok(bdPhoneHint('12345', 'bn') !== null, 'bad phone gets Bangla hint');

// Education presets cover BD path
for (const id of ['ssc', 'hsc', 'dakhil', 'alim', 'diploma', 'honours', 'masters', 'mba', 'mbbs']) {
  ok(BD_EDUCATION_PRESETS.some((p) => p.id === id), `preset ${id}`);
}
ok(BD_EDUCATION_PRESETS.find((p) => p.id === 'ssc')!.resultHint.includes('/ 5.00'), 'SSC GPA /5.00');
ok(BD_EDUCATION_PRESETS.find((p) => p.id === 'honours')!.resultHint.includes('/ 4.00'), 'Honours CGPA /4.00');

// BD CV templates
const bd = CV_TEMPLATES.filter((t) => t.category === 'bangladesh');
ok(CV_TEMPLATES.length === 24, '24 CV templates');
ok(bd.length === 8, '8 Bangladesh CV templates');
for (const id of ['bdjobs-professional', 'bangladesh-govt-job', 'bangla-cv', 'fresher-bangladesh', 'teacher-bd', 'bank-corporate-bd', 'garments-textile', 'ngo-development']) {
  ok(bd.some((t) => t.id === id), `BD template ${id}`);
}
const bangla = CV_TEMPLATES.find((t) => t.id === 'bangla-cv')!;
ok(bangla.fontFamily === 'bengali' && bangla.outputLanguage === 'bn', 'Bangla CV font + headings');
ok(resolveTemplate('minimal-white').id === 'clean-professional', 'removed template fallback');
ok(resolveTemplate('campus-simple').id === 'fresher-bangladesh', 'removed campus fallback');

// applyTemplate sets language/personal/declaration
const applied = applyTemplate(blank, bangla);
ok(applied.outputLanguage === 'bn' && applied.showPersonalDetails === true && applied.showDeclaration === true, 'apply Bangla template');
const bank = applyTemplate(applied, CV_TEMPLATES.find((t) => t.id === 'bank-corporate-bd')!);
ok(bank.showPersonalDetails === false, 'bank template hides personal block');
ok(bank.outputLanguage === 'en', 'English template deterministically resets CV language to en (no sticky mixing)');

// ID + certificate BD sets
ok(ID_CARD_TEMPLATES.length === 15 && CERTIFICATE_TEMPLATES.length === 15, 'ID/cert still 15 each');
ok(ID_CARD_TEMPLATES.filter((t) => t.category === 'bangladesh' || t.bangladesh).length >= 8, 'BD ID templates');
for (const id of ['madrasa-student-bd', 'garments-worker-bd', 'coaching-centre-bd', 'bangla-id-bd']) {
  ok(ID_CARD_TEMPLATES.some((t) => t.id === id), `BD ID ${id}`);
}
ok(resolveIDTemplate('school-horizontal').id === 'school-student', 'removed ID fallback');
ok(resolveIDTemplate('minimal-clean').id === 'employee-office', 'removed minimal ID fallback');
ok(CERTIFICATE_TEMPLATES.filter((t) => t.category === 'bangladesh' || t.bangladesh).length >= 8, 'BD cert templates');
for (const id of ['annual-sports-bd', 'bangla-certificate', 'madrasa-certificate', 'ngo-training-bd']) {
  ok(CERTIFICATE_TEMPLATES.some((t) => t.id === id), `BD cert ${id}`);
}
ok(CERTIFICATE_TEMPLATES.find((t) => t.id === 'bangla-certificate')!.outputLanguage === 'bn', 'Bangla cert language');
ok(resolveCertificateTemplate('online-course').id === 'course-completion', 'removed cert fallback');
ok(resolveCertificateTemplate('creative-award').id === 'participation', 'removed creative cert fallback');

// i18n parity for new headings
ok(TRANSLATIONS.en.cvHeadings.personalDetails === 'Personal Details', 'EN personal heading');
ok(TRANSLATIONS.bn.cvHeadings.personalDetails === 'ব্যক্তিগত তথ্য', 'BN personal heading');
ok(TRANSLATIONS.bn.cvHeadings.references === 'রেফারেন্স', 'BN references heading');
ok(TRANSLATIONS.bn.cvHeadings.declaration === 'ঘোষণা', 'BN declaration heading');

console.log(`bangladesh.test: ${n}/${n} passed (CV ${CV_TEMPLATES.length} + ID ${ID_CARD_TEMPLATES.length} + Cert ${CERTIFICATE_TEMPLATES.length} = ${CV_TEMPLATES.length + ID_CARD_TEMPLATES.length + CERTIFICATE_TEMPLATES.length})`);

// --- Regression: localized personal values + preset leaves fields empty ---
import { educationFromPreset, localizePlace } from '../src/lib/bangladesh';
const pdCv = {
  ...blank, showPersonalDetails: true,
  personalDetails: { ...EMPTY_PERSONAL_DETAILS, nationality: 'Bangladeshi', maritalStatus: 'Single',
    religion: 'Islam', district: 'Cumilla', division: 'Chattogram' },
};
const bnRows = personalDetailRows(pdCv, 'bn');
const bnVal = (label: string) => bnRows.find((r) => r.label === label)?.value;
ok(bnVal('জাতীয়তা') === 'বাংলাদেশি', 'bn nationality value localized');
ok(bnVal('বৈবাহিক অবস্থা') === 'অবিবাহিত', 'bn marital value localized');
ok(bnVal('ধর্ম') === 'ইসলাম', 'bn religion value localized');
ok(bnVal('জেলা') === 'কুমিল্লা', 'bn district value localized');
ok(bnVal('বিভাগ') === 'চট্টগ্রাম', 'bn division value localized');
const enRows = personalDetailRows({ ...pdCv, personalDetails: { ...pdCv.personalDetails, district: 'কুমিল্লা', maritalStatus: 'বিবাহিত' } }, 'en');
ok(enRows.find((r) => r.label === 'District')?.value === 'Cumilla', 'en district from Bangla value');
ok(enRows.find((r) => r.label === 'Marital Status')?.value === 'Married', 'en marital from Bangla value');
ok(localizePlace('Nowhere', 'bn', BD_DISTRICTS) === 'Nowhere', 'unknown place printed as typed');
for (const preset of BD_EDUCATION_PRESETS) {
  const row = educationFromPreset(preset);
  ok(row.degree === preset.degree && row.board === '' && row.group === '' && row.grade === ''
    && row.institution === '' && row.startDate === '' && row.endDate === '',
    `preset ${preset.id}: degree only, no fake board/group/grade`);
}
console.log(`bangladesh regression: ${n} checks total`);
