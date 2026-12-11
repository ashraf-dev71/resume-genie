import type {
  CVData, Language, StudentIDData, SkillBadge, CertificateData,
  ExperienceItem, EducationItem, SkillCategoryItem, ProjectItem,
  CertificationItem, AwardItem, LanguageItem, CustomSection, ReferenceItem,
} from '../types';
import {
  INITIAL_CV_DATA, INITIAL_STUDENT_ID_DATA, INITIAL_CERTIFICATE_DATA,
} from '../data/initialData';

/** ResumeGenie v4 document store.
 * Old versions kept exactly one CV in `resumegenie_cv_data_v1`.
 * v4 keeps a library of CV documents + cover letters in v2 keys and
 * migrates the old single CV in as the first document. Once the v2
 * library has been saved successfully the legacy key is removed (see
 * App persist): keeping both copies meant a stale legacy CV could be
 * resurrected if the v2 key was ever lost, and doubled quota use.
 * The legacy key is still READ for migration, and is only written as
 * an emergency fallback if saving the v2 library fails (quota).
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

/* ---------- deep sanitizers ----------
 * Saved/imported JSON is untrusted: old versions, partial writes and
 * hand-edited backups can contain wrong types at any depth (summary as
 * an object, experiences: [{}], bullets as a string, badges: [null]).
 * Every field is type-checked. A MISSING field falls back to the
 * default (old data keeps working); a present-but-wrong-type field
 * becomes empty/default-for-enums rather than resurrecting sample
 * content the user may have deleted.
 */
const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);

/** String field: missing -> fallback, number -> stringified, other wrong types -> ''. */
const str = (v: unknown, fallback = ''): string => {
  if (v === undefined) return fallback;
  if (typeof v === 'string') return v;
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  return '';
};
const bool = (v: unknown, fallback = false): boolean =>
  typeof v === 'boolean' ? v : fallback;
const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
const color = (v: unknown, fallback: string): string =>
  typeof v === 'string' && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v.trim())
    ? v.trim() : fallback;
/** Array of strings only; non-strings dropped. */
const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
/** Item list: missing -> fallback, wrong type -> [], non-object items dropped, ids deduped. */
function itemList<T extends { id: string }>(
  v: unknown, fallback: T[], prefix: string, sanitize: (raw: Record<string, unknown>) => T,
): T[] {
  if (v === undefined) return structuredClone(fallback);
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: T[] = [];
  for (const raw of v) {
    if (!isObj(raw)) continue;
    const item = sanitize(raw);
    if (!item.id || seen.has(item.id)) item.id = uid(prefix);
    seen.add(item.id);
    out.push(item);
  }
  return out;
}
const itemId = (v: unknown, prefix: string): string =>
  typeof v === 'string' && v.trim() ? v : uid(prefix);

const FONT_FAMILIES = ['sans', 'serif', 'mono', 'display', 'bengali'] as const;
const FONT_SIZES = ['compact', 'normal', 'spacious'] as const;
const PHOTO_SHAPES = ['circle', 'rounded', 'square'] as const;

/** Merge any old/partial/corrupt CV shape over defaults — never crash, never leak wrong types. */
export function mergeCVData(saved: Partial<CVData> | null | undefined): CVData {
  const s: Record<string, unknown> = isObj(saved) ? (saved as Record<string, unknown>) : {};
  const d = INITIAL_CV_DATA;
  const p: Record<string, unknown> = isObj(s.profile) ? s.profile : {};
  const profilePresent = s.profile !== undefined;
  const pd: Record<string, unknown> = isObj(s.personalDetails) ? s.personalDetails : {};
  const pdPresent = s.personalDetails !== undefined;
  const dpd = d.personalDetails!;
  const order = s.activeSectionsOrder === undefined
    ? [...d.activeSectionsOrder]
    : [...new Set(strArr(s.activeSectionsOrder))];
  return {
    profile: {
      fullName: str(p.fullName, profilePresent ? '' : d.profile.fullName),
      jobTitle: str(p.jobTitle, profilePresent ? '' : d.profile.jobTitle),
      email: str(p.email, profilePresent ? '' : d.profile.email),
      phone: str(p.phone, profilePresent ? '' : d.profile.phone),
      location: str(p.location, profilePresent ? '' : d.profile.location),
      website: str(p.website, profilePresent ? '' : d.profile.website),
      linkedin: str(p.linkedin, profilePresent ? '' : d.profile.linkedin),
      github: str(p.github, profilePresent ? '' : d.profile.github),
      photoUrl: str(p.photoUrl, profilePresent ? '' : d.profile.photoUrl),
      photoShape: oneOf(p.photoShape, PHOTO_SHAPES, d.profile.photoShape),
    },
    summary: str(s.summary, d.summary),
    selectedTemplateId: typeof s.selectedTemplateId === 'string' && s.selectedTemplateId
      ? s.selectedTemplateId : d.selectedTemplateId,
    primaryColor: color(s.primaryColor, d.primaryColor),
    secondaryColor: color(s.secondaryColor, d.secondaryColor),
    fontFamily: oneOf(s.fontFamily, FONT_FAMILIES, d.fontFamily),
    fontSize: oneOf(s.fontSize, FONT_SIZES, d.fontSize),
    outputLanguage: s.outputLanguage === 'bn' || s.outputLanguage === 'en'
      ? s.outputLanguage
      : (s.selectedTemplateId === 'bangla-cv' || s.selectedTemplateId === 'bangla-academic' ? 'bn' : 'en'),
    showPhoto: bool(s.showPhoto, d.showPhoto),
    activeSectionsOrder: order.length ? order : [...d.activeSectionsOrder],
    experiences: itemList<ExperienceItem>(s.experiences, d.experiences, 'exp', (r) => ({
      id: itemId(r.id, 'exp'), title: str(r.title), company: str(r.company),
      location: str(r.location), startDate: str(r.startDate), endDate: str(r.endDate),
      current: bool(r.current), bullets: strArr(r.bullets),
    })),
    educations: itemList<EducationItem>(s.educations, d.educations, 'edu', (r) => ({
      id: itemId(r.id, 'edu'), institution: str(r.institution), degree: str(r.degree),
      field: str(r.field), board: str(r.board), group: str(r.group),
      location: str(r.location), startDate: str(r.startDate), endDate: str(r.endDate),
      grade: str(r.grade), bullets: strArr(r.bullets),
    })),
    skillCategories: itemList<SkillCategoryItem>(s.skillCategories, d.skillCategories, 'sc', (r) => ({
      id: itemId(r.id, 'sc'), categoryName: str(r.categoryName),
      // skills may be a comma string in hand-edited data — split it rather than crash on .join
      skills: typeof r.skills === 'string'
        ? r.skills.split(',').map((x) => x.trim()).filter(Boolean)
        : strArr(r.skills),
    })),
    projects: itemList<ProjectItem>(s.projects, d.projects, 'proj', (r) => ({
      id: itemId(r.id, 'proj'), title: str(r.title), role: str(r.role), link: str(r.link),
      tools: str(r.tools), description: str(r.description), bullets: strArr(r.bullets),
    })),
    certifications: itemList<CertificationItem>(s.certifications, d.certifications, 'cert', (r) => ({
      id: itemId(r.id, 'cert'), name: str(r.name), issuer: str(r.issuer),
      issueDate: str(r.issueDate), credentialId: str(r.credentialId), url: str(r.url),
      ...(typeof r.badgeType === 'string' ? { badgeType: r.badgeType } : {}),
    })),
    awards: itemList<AwardItem>(s.awards, d.awards, 'aw', (r) => ({
      id: itemId(r.id, 'aw'), title: str(r.title), issuer: str(r.issuer),
      year: str(r.year), description: str(r.description),
    })),
    languages: itemList<LanguageItem>(s.languages, d.languages, 'lang', (r) => ({
      id: itemId(r.id, 'lang'), language: str(r.language), proficiency: str(r.proficiency),
    })),
    customSections: itemList<CustomSection>(s.customSections, d.customSections, 'cs', (r) => ({
      id: itemId(r.id, 'cs'), title: str(r.title),
      items: itemList(r.items, [], 'csi', (i) => ({
        id: itemId(i.id, 'csi'), heading: str(i.heading), subheading: str(i.subheading),
        date: str(i.date), bullets: strArr(i.bullets),
      })),
    })),
    personalDetails: {
      fathersName: str(pd.fathersName, pdPresent ? '' : dpd.fathersName),
      mothersName: str(pd.mothersName, pdPresent ? '' : dpd.mothersName),
      dateOfBirth: str(pd.dateOfBirth, pdPresent ? '' : dpd.dateOfBirth),
      nationality: str(pd.nationality, pdPresent ? '' : dpd.nationality),
      religion: str(pd.religion, pdPresent ? '' : dpd.religion),
      maritalStatus: str(pd.maritalStatus, pdPresent ? '' : dpd.maritalStatus),
      bloodGroup: str(pd.bloodGroup, pdPresent ? '' : dpd.bloodGroup),
      presentAddress: str(pd.presentAddress, pdPresent ? '' : dpd.presentAddress),
      permanentAddress: str(pd.permanentAddress, pdPresent ? '' : dpd.permanentAddress),
      district: str(pd.district, pdPresent ? '' : dpd.district),
      division: str(pd.division, pdPresent ? '' : dpd.division),
    },
    showPersonalDetails: bool(s.showPersonalDetails, false),
    references: itemList<ReferenceItem>(s.references, [], 'ref', (r) => ({
      id: itemId(r.id, 'ref'), name: str(r.name), designation: str(r.designation),
      organization: str(r.organization), phone: str(r.phone), email: str(r.email),
      relation: str(r.relation),
    })),
    showDeclaration: bool(s.showDeclaration, false),
    declarationUserSet: bool(s.declarationUserSet, false),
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

/** Sanitize a cover letter: missing fields get defaults, wrong types become ''. */
export function mergeCoverData(
  saved: Partial<CoverLetterData> | null | undefined, cv?: CVData,
): CoverLetterData {
  const s: Record<string, unknown> = isObj(saved) ? (saved as Record<string, unknown>) : {};
  const d = defaultCoverLetter(cv);
  return {
    senderName: str(s.senderName, d.senderName),
    senderTitle: str(s.senderTitle, d.senderTitle),
    email: str(s.email, d.email),
    phone: str(s.phone, d.phone),
    location: str(s.location, d.location),
    date: str(s.date, d.date),
    recipientName: str(s.recipientName, d.recipientName),
    recipientTitle: str(s.recipientTitle, d.recipientTitle),
    company: str(s.company, d.company),
    companyLocation: str(s.companyLocation, d.companyLocation),
    role: str(s.role, d.role),
    subject: str(s.subject, d.subject),
    greeting: str(s.greeting, d.greeting),
    body: str(s.body, d.body),
    closing: str(s.closing, d.closing),
    style: oneOf(s.style, ['classic', 'modern', 'minimal'] as const, d.style),
    primaryColor: color(s.primaryColor, d.primaryColor),
    outputLanguage: s.outputLanguage === 'bn' || s.outputLanguage === 'en'
      ? s.outputLanguage : d.outputLanguage,
  };
}

const ID_LAYOUTS = ['vertical', 'horizontal'] as const;
const ID_THEMES = ['university-blue', 'tech-emerald', 'crimson-academy', 'midnight-gold', 'medical-cyan', 'cyber-slate'] as const;
const ID_DESIGNS = ['standard-corporate', 'tech-silicon', 'executive-smartchip', 'medical-emergency', 'cyber-keycard', 'university-classic', 'conference-vip', 'swiss-minimalist', 'sports-athletic', 'police-security', 'horizontal-dualcol', 'horizontal-campus', 'horizontal-transit'] as const;
const ID_HEADERS = ['gradient', 'curved', 'slanted', 'minimal', 'badge-top', 'split-vertical', 'frame', 'cyber', 'shield'] as const;
const ID_PATTERNS = ['dots', 'grid', 'waves', 'hex', 'circuit', 'stripes', 'none'] as const;
const ID_BORDERS = ['rounded-2xl', 'rounded-xl', 'pill', 'chamfer'] as const;

/** Sanitize ID-card data over defaults (object-valued fields become ''). */
export function sanitizeStudentIDData(saved: unknown): StudentIDData {
  const s: Record<string, unknown> = isObj(saved) ? saved : {};
  const d = INITIAL_STUDENT_ID_DATA;
  const present = saved !== undefined && saved !== null;
  const f = (k: keyof StudentIDData) => str(s[k], present ? '' : String(d[k] ?? ''));
  return {
    instituteName: f('instituteName'), instituteSub: f('instituteSub'),
    instituteLogoUrl: f('instituteLogoUrl'), studentName: f('studentName'),
    idNumber: f('idNumber'), department: f('department'), program: f('program'),
    batch: f('batch'), bloodGroup: f('bloodGroup'), dob: f('dob'),
    validity: f('validity'), emergencyContact: f('emergencyContact'),
    studentPhone: f('studentPhone'), studentEmail: f('studentEmail'),
    address: f('address'), studentPhotoUrl: f('studentPhotoUrl'),
    signatureUrl: f('signatureUrl'), qrPayload: f('qrPayload'),
    barcodeNumber: f('barcodeNumber'),
    layout: oneOf(s.layout, ID_LAYOUTS, d.layout),
    theme: oneOf(s.theme, ID_THEMES, d.theme),
    designType: s.designType === undefined ? d.designType : oneOf(s.designType, ID_DESIGNS, 'standard-corporate'),
    primaryColor: color(s.primaryColor, d.primaryColor),
    secondaryColor: color(s.secondaryColor, d.secondaryColor),
    selectedTemplateId: typeof s.selectedTemplateId === 'string' ? s.selectedTemplateId : d.selectedTemplateId,
    headerStyle: s.headerStyle === undefined ? d.headerStyle : oneOf(s.headerStyle, ID_HEADERS, 'gradient'),
    bgPattern: s.bgPattern === undefined ? d.bgPattern : oneOf(s.bgPattern, ID_PATTERNS, 'none'),
    accentColor: s.accentColor === undefined ? d.accentColor : color(s.accentColor, d.secondaryColor),
    instituteNameBn: f('instituteNameBn'), className: f('className'), section: f('section'),
    shift: f('shift'), roll: f('roll'), session: f('session'), group: f('group'),
    guardianName: f('guardianName'), guardianPhone: f('guardianPhone'),
    designation: f('designation'), joiningDate: f('joiningDate'), badgeText: f('badgeText'),
    borderStyle: s.borderStyle === undefined ? d.borderStyle : oneOf(s.borderStyle, ID_BORDERS, 'rounded-2xl'),
    outputLanguage: s.outputLanguage === 'bn' || s.outputLanguage === 'en' ? s.outputLanguage : 'en',
  };
}

const CERT_THEMES = ['gold-classic', 'navy-ivy', 'emerald-modern', 'burgundy-royal'] as const;
const CERT_LAYOUTS = ['classic-royal', 'modern-bauhaus', 'corporate-sash', 'art-deco', 'cyber-matrix', 'academic-diploma', 'botanical-ivy', 'sports-championship', 'minimalist-monoline', 'youth-achievement'] as const;
const CERT_BORDERS = ['double-gold', 'ornate-crest', 'modern-geometric', 'ribbon-frame', 'minimalist-line', 'vintage-guilloche', 'cyber-bracket', 'diploma-classic', 'botanical-ivy', 'royal-seal'] as const;
const CERT_SEALS = ['gold-sunburst', 'silver-star', 'emerald-shield', 'bronze-medal', 'ruby-crest', 'sapphire-ribbon'] as const;
const CERT_FONTS = ['serif-regal', 'playfair-modern', 'cinzel-academic', 'sans-tech', 'classic-formal'] as const;

/** Sanitize certificate data over defaults. */
export function sanitizeCertificateData(saved: unknown): CertificateData {
  const s: Record<string, unknown> = isObj(saved) ? saved : {};
  const d = INITIAL_CERTIFICATE_DATA;
  const present = saved !== undefined && saved !== null;
  const f = (k: keyof CertificateData) => str(s[k], present ? '' : String(d[k] ?? ''));
  return {
    certificateId: f('certificateId'), recipientName: f('recipientName'),
    title: f('title'), courseOrEvent: f('courseOrEvent'),
    courseOrWorkshop: f('courseOrWorkshop'), organizationName: f('organizationName'),
    organization: f('organization'), organizationLogoUrl: f('organizationLogoUrl'),
    description: f('description'), issueDate: f('issueDate'),
    signatory1Name: f('signatory1Name'), signatory1Title: f('signatory1Title'),
    signatory1SignatureUrl: f('signatory1SignatureUrl'),
    signatory1Signature: f('signatory1Signature'),
    signatory2Name: f('signatory2Name'), signatory2Title: f('signatory2Title'),
    signatory2SignatureUrl: f('signatory2SignatureUrl'),
    signatory2Signature: f('signatory2Signature'),
    sealStyle: oneOf(s.sealStyle, ['gold', 'silver', 'bronze', 'emerald'] as const, d.sealStyle ?? 'gold'),
    themeColor: s.themeColor === undefined ? d.themeColor : color(s.themeColor, '#1e3a8a'),
    theme: s.theme === undefined ? d.theme : oneOf(s.theme, CERT_THEMES, 'gold-classic'),
    layoutType: s.layoutType === undefined ? d.layoutType : oneOf(s.layoutType, CERT_LAYOUTS, 'classic-royal'),
    selectedTemplateId: typeof s.selectedTemplateId === 'string' ? s.selectedTemplateId : d.selectedTemplateId,
    borderStyle: s.borderStyle === undefined ? d.borderStyle : oneOf(s.borderStyle, CERT_BORDERS, 'double-gold'),
    sealType: s.sealType === undefined ? d.sealType : oneOf(s.sealType, CERT_SEALS, 'gold-sunburst'),
    fontPairing: s.fontPairing === undefined ? d.fontPairing : oneOf(s.fontPairing, CERT_FONTS, 'serif-regal'),
    primaryColor: s.primaryColor === undefined ? d.primaryColor : color(s.primaryColor, '#1e3a8a'),
    secondaryColor: s.secondaryColor === undefined ? d.secondaryColor : color(s.secondaryColor, '#b45309'),
    backgroundColor: s.backgroundColor === undefined ? d.backgroundColor : color(s.backgroundColor, '#ffffff'),
    recipientClass: f('recipientClass'), roll: f('roll'), session: f('session'),
    position: f('position'),
    outputLanguage: s.outputLanguage === 'bn' || s.outputLanguage === 'en' ? s.outputLanguage : 'en',
  };
}

const BADGE_PROVIDERS = ['Google', 'Microsoft', 'AWS', 'Coursera', 'Meta', 'Harvard', 'IBM', 'Other'] as const;
const BADGE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Specialist'] as const;

/** Sanitize a badges list: [null] -> [], wrong-typed fields coerced, ids deduped. */
export function sanitizeSkillBadges(saved: unknown): SkillBadge[] {
  if (!Array.isArray(saved)) return [];
  return itemList<SkillBadge>(saved, [], 'badge', (r) => ({
    id: itemId(r.id, 'badge'), title: str(r.title),
    provider: oneOf(r.provider, BADGE_PROVIDERS, 'Other'),
    iconType: str(r.iconType, 'award'), credentialId: str(r.credentialId),
    verificationUrl: str(r.verificationUrl), issueDate: str(r.issueDate),
    ...(typeof r.expiryDate === 'string' ? { expiryDate: r.expiryDate } : {}),
    level: oneOf(r.level, BADGE_LEVELS, 'Beginner'),
    showOnCV: bool(r.showOnCV, false),
  }));
}

export interface CVLibrary { activeId: string; documents: CVDocument[]; }
export interface CoverLibrary { activeId: string; documents: CoverDocument[]; }

function parse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}

const sanitizeName = (v: unknown, fallback: string): string =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, 200) : fallback;
const sanitizeUpdatedAt = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : Date.now();

/** Normalize a raw document list: drop junk, dedupe/regenerate ids, sanitize meta + data. */
function sanitizeDocuments<D>(
  raw: unknown, prefix: string, fallbackName: string, sanitizeData: (d: unknown) => D,
): { id: string; name: string; updatedAt: number; data: D }[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: { id: string; name: string; updatedAt: number; data: D }[] = [];
  for (const entry of raw) {
    if (!isObj(entry)) continue;
    let id = typeof entry.id === 'string' && entry.id.trim() ? entry.id : uid(prefix);
    if (seen.has(id)) id = uid(prefix);
    seen.add(id);
    out.push({
      id,
      name: sanitizeName(entry.name, fallbackName),
      updatedAt: sanitizeUpdatedAt(entry.updatedAt),
      data: sanitizeData(entry.data),
    });
  }
  return out;
}

const pickActiveId = <T extends { id: string }>(docs: T[], wanted: unknown): string =>
  typeof wanted === 'string' && docs.some((d) => d.id === wanted) ? wanted : docs[0].id;

/** Load the CV library, migrating the legacy single-CV key if needed. */
export function loadCVLibrary(storage: Pick<Storage, 'getItem'>): CVLibrary {
  let raw: string | null = null;
  try { raw = storage.getItem(CV_LIBRARY_KEY); } catch { raw = null; }
  const lib = parse<Record<string, unknown>>(raw);
  if (lib && Array.isArray(lib.documents) && lib.documents.length > 0) {
    const documents = sanitizeDocuments(lib.documents, 'cv', 'My CV',
      (d) => mergeCVData(isObj(d) ? (d as Partial<CVData>) : undefined));
    if (documents.length) return { activeId: pickActiveId(documents, lib.activeId), documents };
  }
  // Migration path: old single CV becomes document #1.
  let legacyRaw: string | null = null;
  try { legacyRaw = storage.getItem(LEGACY_CV_KEY); } catch { legacyRaw = null; }
  const legacy = parse<Partial<CVData>>(legacyRaw);
  const data = mergeCVData(isObj(legacy) ? legacy : undefined);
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
  let raw: string | null = null;
  try { raw = storage.getItem(COVER_LIBRARY_KEY); } catch { raw = null; }
  const lib = parse<Record<string, unknown>>(raw);
  if (lib && Array.isArray(lib.documents) && lib.documents.length > 0) {
    const documents = sanitizeDocuments(lib.documents, 'cover', 'Cover Letter',
      (d) => mergeCoverData(isObj(d) ? (d as Partial<CoverLetterData>) : undefined, cv));
    if (documents.length) return { activeId: pickActiveId(documents, lib.activeId), documents };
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
export interface BackupExtras {
  idCard?: StudentIDData;
  certificate?: CertificateData;
  skillBadges?: SkillBadge[];
}

export interface BackupFile {
  app: 'resumegenie';
  version: 4;
  exportedAt: string;
  cvLibrary: CVLibrary;
  coverLibrary: CoverLibrary;
  /** Added later; older backups simply don't have these. */
  idCard?: StudentIDData;
  certificate?: CertificateData;
  skillBadges?: SkillBadge[];
}

export function serializeBackup(cv: CVLibrary, cover: CoverLibrary, extras?: BackupExtras): string {
  const backup: BackupFile = {
    app: 'resumegenie', version: 4, exportedAt: new Date().toISOString(),
    cvLibrary: cv, coverLibrary: cover,
    ...(extras?.idCard ? { idCard: sanitizeStudentIDData(extras.idCard) } : {}),
    ...(extras?.certificate ? { certificate: sanitizeCertificateData(extras.certificate) } : {}),
    ...(extras?.skillBadges ? { skillBadges: sanitizeSkillBadges(extras.skillBadges) } : {}),
  };
  return JSON.stringify(backup, null, 2);
}

export interface ParsedImport {
  kind: 'backup' | 'single-cv';
  cv?: CVLibrary;
  cover?: CoverLibrary;
  idCard?: StudentIDData;
  certificate?: CertificateData;
  skillBadges?: SkillBadge[];
}

/** Parse a backup file OR a single exported CV JSON. Throws on invalid input. */
export function parseImport(text: string): ParsedImport {
  const parsed: unknown = JSON.parse(text);
  if (!isObj(parsed)) throw new Error('Invalid file');
  const raw = parsed;
  if ((raw.app === 'resumegenie' || isObj(raw.cvLibrary)) && isObj(raw.cvLibrary)) {
    const cvRaw = raw.cvLibrary;
    const documents = sanitizeDocuments(cvRaw.documents, 'cv', 'My CV',
      (d) => mergeCVData(isObj(d) ? (d as Partial<CVData>) : undefined));
    if (!documents.length) throw new Error('No CV found in backup');
    const coverRaw = isObj(raw.coverLibrary) ? raw.coverLibrary : undefined;
    const coverDocs = coverRaw
      ? sanitizeDocuments(coverRaw.documents, 'cover', 'Cover Letter',
        (d) => mergeCoverData(isObj(d) ? (d as Partial<CoverLetterData>) : undefined))
      : [];
    // Accept both current extra keys and plausible aliases from hand-made backups.
    const idRaw = raw.idCard ?? raw.idData ?? raw.studentIdData;
    const certRaw = raw.certificate ?? raw.certData ?? raw.certificateData;
    const badgesRaw = raw.skillBadges ?? raw.badges;
    return {
      kind: 'backup',
      cv: { activeId: pickActiveId(documents, cvRaw.activeId), documents },
      cover: coverDocs.length
        ? { activeId: pickActiveId(coverDocs, coverRaw?.activeId), documents: coverDocs }
        : undefined,
      ...(isObj(idRaw) ? { idCard: sanitizeStudentIDData(idRaw) } : {}),
      ...(isObj(certRaw) ? { certificate: sanitizeCertificateData(certRaw) } : {}),
      ...(Array.isArray(badgesRaw) ? { skillBadges: sanitizeSkillBadges(badgesRaw) } : {}),
    };
  }
  // Single CV export: { name?, data } or a bare CVData object.
  const dataCandidate = isObj(raw.data) ? raw.data : raw;
  if ('profile' in dataCandidate || 'experiences' in dataCandidate) {
    const data = mergeCVData(dataCandidate as Partial<CVData>);
    const doc: CVDocument = {
      id: uid('cv'),
      name: sanitizeName(raw.name, data.profile.fullName || 'Imported CV'),
      updatedAt: Date.now(),
      data,
    };
    return { kind: 'single-cv', cv: { activeId: doc.id, documents: [doc] } };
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
