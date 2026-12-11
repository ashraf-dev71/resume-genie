import type { CVData, Language } from '../types';
import { INITIAL_CV_DATA } from '../data/initialData';

/** ResumeGenie v4 document store.
 * Old versions kept exactly one CV in `resumegenie_cv_data_v1`.
 * v4 keeps a library of CV documents + cover letters in v2 keys and
 * migrates the old single CV in as the first document. The old key is
 * also kept in sync with the active CV so nothing that read it breaks.
 */
export const CV_LIBRARY_KEY = 'resumegenie_cv_library_v2';
export const COVER_LIBRARY_KEY = 'resumegenie_cover_library_v2';
export const LEGACY_CV_KEY = 'resumegenie_cv_data_v1';

export interface CVDocument {
  id: string;
  name: string;
  updatedAt: number;
  data: CVData;
}

export type CoverStyle = 'classic' | 'modern' | 'minimal';

export interface CoverLetterData {
  senderName: string;
  senderTitle: string;
  email: string;
  phone: string;
  location: string;
  date: string;
  recipientName: string;
  recipientTitle: string;
  company: string;
  companyLocation: string;
  role: string;
  subject: string;
  greeting: string;
  body: string;
  closing: string;
  style: CoverStyle;
  primaryColor: string;
  /** Letter output language — subject/placeholder/font follow it. */
  outputLanguage?: Language;
}

export interface CoverDocument {
  id: string;
  name: string;
  updatedAt: number;
  data: CoverLetterData;
}

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const arr = <T,>(v: unknown, fallback: T[]): T[] => (Array.isArray(v) ? (v as T[]) : fallback);

/** Merge any old/partial CV shape over defaults — never crash on old data. */
export function mergeCVData(saved: Partial<CVData> | null | undefined): CVData {
  const s = saved && typeof saved === 'object' ? saved : {};
  return {
    ...INITIAL_CV_DATA,
    ...s,
    profile: { ...INITIAL_CV_DATA.profile, ...(s.profile || {}) },
    experiences: arr(s.experiences, INITIAL_CV_DATA.experiences),
    educations: arr(s.educations, INITIAL_CV_DATA.educations),
    skillCategories: arr(s.skillCategories, INITIAL_CV_DATA.skillCategories),
    projects: arr(s.projects, INITIAL_CV_DATA.projects),
    certifications: arr(s.certifications, INITIAL_CV_DATA.certifications),
    awards: arr(s.awards, INITIAL_CV_DATA.awards),
    languages: arr(s.languages, INITIAL_CV_DATA.languages),
    customSections: arr(s.customSections, INITIAL_CV_DATA.customSections),
    activeSectionsOrder: arr(s.activeSectionsOrder, INITIAL_CV_DATA.activeSectionsOrder),
    personalDetails: { ...INITIAL_CV_DATA.personalDetails!, ...((s.personalDetails as object) || {}) },
    showPersonalDetails: typeof s.showPersonalDetails === 'boolean' ? s.showPersonalDetails : false,
    references: arr(s.references, []),
    showDeclaration: typeof s.showDeclaration === 'boolean' ? s.showDeclaration : false,
    outputLanguage: s.outputLanguage === 'bn' || s.outputLanguage === 'en'
      ? s.outputLanguage
      : (s.selectedTemplateId === 'bangla-cv' || s.selectedTemplateId === 'bangla-academic' ? 'bn' : 'en'),
  };
}

export function blankCVData(): CVData {
  const base = structuredClone(INITIAL_CV_DATA);
  return {
    ...base,
    profile: { ...base.profile, fullName: '', jobTitle: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '', photoUrl: '' },
    summary: '',
    experiences: [], educations: [], skillCategories: [], projects: [],
    certifications: [], awards: [], languages: [], customSections: [],
    personalDetails: { fathersName: '', mothersName: '', dateOfBirth: '', nationality: 'Bangladeshi', religion: '', maritalStatus: '', bloodGroup: '', presentAddress: '', permanentAddress: '', district: '', division: '' },
    showPersonalDetails: true, references: [], showDeclaration: true,
  };
}

export interface CVLibrary { activeId: string; documents: CVDocument[]; }
export interface CoverLibrary { activeId: string; documents: CoverDocument[]; }

function parse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}

/** Load the CV library, migrating the legacy single-CV key if needed. */
export function loadCVLibrary(storage: Pick<Storage, 'getItem'>): CVLibrary {
  const lib = parse<CVLibrary>(storage.getItem(CV_LIBRARY_KEY));
  if (lib && Array.isArray(lib.documents) && lib.documents.length > 0) {
    const documents = lib.documents
      .filter((d) => d && typeof d === 'object')
      .map((d) => ({
        id: typeof d.id === 'string' && d.id ? d.id : uid('cv'),
        name: typeof d.name === 'string' && d.name ? d.name : 'My CV',
        updatedAt: typeof d.updatedAt === 'number' ? d.updatedAt : Date.now(),
        data: mergeCVData(d.data),
      }));
    if (documents.length) {
      const activeId = documents.some((d) => d.id === lib.activeId) ? lib.activeId : documents[0].id;
      return { activeId, documents };
    }
  }
  // Migration path: old single CV becomes document #1.
  const legacy = parse<Partial<CVData>>(storage.getItem(LEGACY_CV_KEY));
  const data = mergeCVData(legacy);
  const doc: CVDocument = {
    id: uid('cv'),
    name: data.profile.fullName ? `${data.profile.fullName} — CV` : 'My CV',
    updatedAt: Date.now(),
    data,
  };
  return { activeId: doc.id, documents: [doc] };
}

export const COVER_DEFAULTS: Record<Language, { recipientName: string; greeting: string; body: string; closing: string; companyLocation: string }> = {
  en: {
    recipientName: 'Hiring Manager',
    greeting: 'Dear Hiring Manager,',
    body: [
      'I am excited to apply for this position. With my experience and skills, I believe I can contribute meaningfully to your team from day one.',
      'In my previous work I focused on delivering measurable results, collaborating closely with teammates, and continuously improving how things are done. I would welcome the chance to bring the same energy and discipline to your organisation.',
      'Thank you for considering my application. I look forward to the opportunity to discuss how my background fits your needs.',
    ].join('\n\n'),
    closing: 'Sincerely,',
    companyLocation: 'Dhaka, Bangladesh',
  },
  bn: {
    recipientName: 'নিয়োগ ব্যবস্থাপক',
    greeting: 'মাননীয় নিয়োগ ব্যবস্থাপক,',
    body: [
      'আমি এই পদের জন্য আবেদন করতে আগ্রহী। আমার অভিজ্ঞতা ও দক্ষতা দিয়ে প্রথম দিন থেকেই আপনার দলে অর্থবহ অবদান রাখতে পারব বলে বিশ্বাস করি।',
      'আগের কাজে আমি পরিমাপযোগ্য ফলাফল, দলগত সহযোগিতা এবং কাজের মান ক্রমাগত উন্নত করার দিকে মনোযোগ দিয়েছি। একই উদ্যম ও শৃঙ্খলা আপনার প্রতিষ্ঠানে নিয়ে আসার সুযোগ পেলে কৃতজ্ঞ থাকব।',
      'আমার আবেদন বিবেচনা করার জন্য ধন্যবাদ। আমার পটভূমি আপনার প্রয়োজন অনুযায়ী কীভাবে উপযুক্ত, তা আলোচনার সুযোগের অপেক্ষায় রইলাম।',
    ].join('\n\n'),
    closing: 'বিনীত,',
    companyLocation: 'ঢাকা, বাংলাদেশ',
  },
};

/** Convert an English "12 December 2026" style date to Bangla, and back. */
export function localizeCoverDate(date: string, lang: Language): string {
  const monthsEn = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const monthsBn = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
  const toBnDigits = (v: string) => v.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const toEnDigits = (v: string) => v.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  let out = date;
  if (lang === 'bn') {
    monthsEn.forEach((m, i) => { out = out.replace(m, monthsBn[i]); });
    out = toBnDigits(out);
  } else {
    monthsBn.forEach((m, i) => { out = out.replace(m, monthsEn[i]); });
    out = toEnDigits(out);
  }
  return out;
}

export function defaultCoverLetter(cv?: CVData, lang?: Language): CoverLetterData {
  const p = cv?.profile;
  const outputLanguage: Language = lang ?? (cv?.outputLanguage === 'bn' ? 'bn' : 'en');
  const d = COVER_DEFAULTS[outputLanguage];
  const today = localizeCoverDate(
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    outputLanguage,
  );
  return {
    senderName: p?.fullName || '',
    senderTitle: p?.jobTitle || '',
    email: p?.email || '',
    phone: p?.phone || '',
    location: p?.location || '',
    date: today,
    recipientName: d.recipientName,
    recipientTitle: '',
    company: '',
    companyLocation: d.companyLocation,
    role: p?.jobTitle || '',
    subject: '',
    greeting: d.greeting,
    body: d.body,
    closing: d.closing,
    style: 'modern',
    primaryColor: cv?.primaryColor || '#4f46e5',
    outputLanguage,
  };
}

export function loadCoverLibrary(storage: Pick<Storage, 'getItem'>, cv?: CVData): CoverLibrary {
  const lib = parse<CoverLibrary>(storage.getItem(COVER_LIBRARY_KEY));
  if (lib && Array.isArray(lib.documents) && lib.documents.length > 0) {
    const documents = lib.documents.filter((d) => d && typeof d === 'object').map((d) => ({
      id: typeof d.id === 'string' && d.id ? d.id : uid('cover'),
      name: typeof d.name === 'string' && d.name ? d.name : 'Cover Letter',
      updatedAt: typeof d.updatedAt === 'number' ? d.updatedAt : Date.now(),
      data: { ...defaultCoverLetter(cv), ...(d.data || {}) },
    }));
    if (documents.length) {
      const activeId = documents.some((d) => d.id === lib.activeId) ? lib.activeId : documents[0].id;
      return { activeId, documents };
    }
  }
  const doc: CoverDocument = { id: uid('cover'), name: 'Cover Letter', updatedAt: Date.now(), data: defaultCoverLetter(cv) };
  return { activeId: doc.id, documents: [doc] };
}

/* ---------- pure CRUD helpers (unit-tested) ---------- */
export function duplicateDocument<T extends { id: string; name: string; updatedAt: number }>(docs: T[], id: string, prefix: string): T[] {
  const src = docs.find((d) => d.id === id);
  if (!src) return docs;
  const copy = structuredClone(src);
  copy.id = uid(prefix);
  copy.name = `${src.name} (copy)`;
  copy.updatedAt = Date.now();
  return [...docs, copy];
}

export function removeDocument<T extends { id: string }>(docs: T[], id: string): T[] {
  if (docs.length <= 1) return docs; // always keep at least one document
  return docs.filter((d) => d.id !== id);
}

export function renameDocument<T extends { id: string; name: string; updatedAt: number }>(docs: T[], id: string, name: string): T[] {
  const clean = name.trim();
  if (!clean) return docs;
  return docs.map((d) => (d.id === id ? { ...d, name: clean, updatedAt: Date.now() } : d));
}

/* ---------- import / export (backup & restore) ---------- */
export interface BackupFile {
  app: 'resumegenie';
  version: 4;
  exportedAt: string;
  cvLibrary: CVLibrary;
  coverLibrary: CoverLibrary;
}

export function serializeBackup(cv: CVLibrary, cover: CoverLibrary): string {
  const backup: BackupFile = { app: 'resumegenie', version: 4, exportedAt: new Date().toISOString(), cvLibrary: cv, coverLibrary: cover };
  return JSON.stringify(backup, null, 2);
}

/** Parse a backup file OR a single exported CV JSON. Throws on invalid input. */
export function parseImport(text: string): { cv?: CVLibrary; cover?: CoverLibrary } {
  const raw = JSON.parse(text) as Record<string, unknown>;
  if (!raw || typeof raw !== 'object') throw new Error('Invalid file');
  if (raw.app === 'resumegenie' && raw.cvLibrary) {
    const cvRaw = raw.cvLibrary as CVLibrary;
    const documents = (cvRaw.documents || []).map((d) => ({ ...d, id: d.id || uid('cv'), data: mergeCVData(d.data) }));
    if (!documents.length) throw new Error('No CV found in backup');
    const coverRaw = raw.coverLibrary as CoverLibrary | undefined;
    const coverDocs = (coverRaw?.documents || []).map((d) => ({ ...d, id: d.id || uid('cover'), data: { ...defaultCoverLetter(), ...(d.data || {}) } }));
    return {
      cv: { activeId: documents.some((d) => d.id === cvRaw.activeId) ? cvRaw.activeId : documents[0].id, documents },
      cover: coverDocs.length ? { activeId: coverDocs[0].id, documents: coverDocs } : undefined,
    };
  }
  // Single CV export: { name?, data } or a bare CVData object.
  const dataCandidate = (raw.data && typeof raw.data === 'object' ? raw.data : raw) as Partial<CVData>;
  if (dataCandidate && typeof dataCandidate === 'object' && ('profile' in dataCandidate || 'experiences' in dataCandidate)) {
    const data = mergeCVData(dataCandidate);
    const doc: CVDocument = { id: uid('cv'), name: typeof raw.name === 'string' ? raw.name : (data.profile.fullName || 'Imported CV'), updatedAt: Date.now(), data };
    return { cv: { activeId: doc.id, documents: [doc] } };
  }
  throw new Error('Unrecognised file — expected a ResumeGenie backup or CV JSON');
}

export function serializeSingleCV(doc: CVDocument): string {
  return JSON.stringify({ app: 'resumegenie-cv', version: 4, name: doc.name, data: doc.data }, null, 2);
}

export function downloadTextFile(filename: string, text: string) {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
