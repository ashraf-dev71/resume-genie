import { CVData, CVTemplate, TemplateCategory } from '../types';

/** Curated CV templates — deliberately small (24), Bangladesh-first first.
 * BD research: govt/bank/NGO/local CVs expect photo, personal-details
 * block, SSC/HSC board+group+GPA, references + declaration; MNC/IT/ATS
 * prefer clean single-column without personal details. Both are here.
 * Research: top builders win with few reviewed designs (Novoresume 16,
 * Zety 18 core) rather than hundreds of near-duplicates; single-column
 * clean layouts parse best in ATS, two-column/creative suits human readers.
 * Old saved CVs with deleted template ids fall back via resolveTemplate(). */
export const CV_TEMPLATES: CVTemplate[] = [
  { id: 'bdjobs-professional', name: 'BDJobs Professional', nameBn: 'বিডিজবস প্রফেশনাল', category: 'bangladesh', layout: 'single', primaryColor: '#065f46', secondaryColor: '#059669', fontFamily: 'sans', atsScore: 96, tags: ['bangladesh'], description: 'Bangladesh standard: photo, personal details, education with board & GPA, references.', descriptionBn: 'বাংলাদেশের মানসম্মত ফরম্যাট: ছবি, ব্যক্তিগত তথ্য, বোর্ড ও GPA সহ শিক্ষা, রেফারেন্স।', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for BDJobs & most jobs in Bangladesh', bestForBn: 'BDJobs ও বাংলাদেশের বেশিরভাগ চাকরির জন্য' },
  { id: 'bangladesh-govt-job', name: 'Bangladesh Govt Job', nameBn: 'বাংলাদেশ সরকারি চাকরি', category: 'bangladesh', layout: 'harvard-classic', primaryColor: '#14532d', secondaryColor: '#b45309', fontFamily: 'serif', atsScore: 94, tags: ['bangladesh'], description: 'Formal traditional format for government, BCS biodata style and public offices.', descriptionBn: 'সরকারি চাকরি, BCS বায়োডাটা ধরন ও সরকারি অফিসের আনুষ্ঠানিক ফরম্যাট।', hasPhoto: true, borderStyle: 'frame', recommended: true, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for government & BCS-style applications', bestForBn: 'সরকারি চাকরি ও BCS ধরনের আবেদনের জন্য' },
  { id: 'bangla-cv', name: 'বাংলা সিভি (Bangla CV)', nameBn: 'বাংলা সিভি', category: 'bangladesh', layout: 'single', primaryColor: '#065f46', secondaryColor: '#d97706', fontFamily: 'bengali', atsScore: 92, tags: ['bangladesh'], description: 'Full Bangla headings and font, personal details and declaration included.', descriptionBn: 'সম্পূর্ণ বাংলা শিরোনাম ও ফন্ট, ব্যক্তিগত তথ্য ও ঘোষণা সহ।', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bangladesh: true, showPersonalDetails: true, outputLanguage: 'bn', bestForEn: 'Best when the circular asks for a Bangla CV', bestForBn: 'বিজ্ঞপ্তিতে বাংলা CV চাইলে এটাই সেরা' },
  { id: 'fresher-bangladesh', name: 'Fresher Bangladesh', nameBn: 'ফ্রেশার বাংলাদেশ', category: 'bangladesh', layout: 'single', primaryColor: '#047857', secondaryColor: '#0ea5e9', fontFamily: 'sans', atsScore: 97, tags: ['bangladesh'], description: 'Education-first one page for BD freshers: SSC/HSC results up front.', descriptionBn: 'বাংলাদেশি ফ্রেশারদের জন্য শিক্ষা-প্রথম এক পেজ: SSC/HSC ফলাফল সামনে।', hasPhoto: true, borderStyle: 'none', recommended: true, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for freshers & first job in BD', bestForBn: 'ফ্রেশার ও প্রথম চাকরির জন্য' },
  { id: 'teacher-bd', name: 'Teacher (BD)', nameBn: 'শিক্ষক (বাংলাদেশ)', category: 'bangladesh', layout: 'single', primaryColor: '#166534', secondaryColor: '#65a30d', fontFamily: 'sans', atsScore: 95, tags: ['bangladesh'], description: 'For school, college and madrasa teaching posts; training and subjects clear.', descriptionBn: 'স্কুল, কলেজ ও মাদ্রাসার শিক্ষক পদের জন্য; প্রশিক্ষণ ও বিষয় স্পষ্ট।', hasPhoto: true, borderStyle: 'thin', recommended: false, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for school/college/madrasa teachers', bestForBn: 'স্কুল, কলেজ ও মাদ্রাসা শিক্ষকদের জন্য' },
  { id: 'bank-corporate-bd', name: 'Bank & Corporate BD', nameBn: 'ব্যাংক ও কর্পোরেট', category: 'bangladesh', layout: 'modern-header', primaryColor: '#1e3a8a', secondaryColor: '#0ea5e9', fontFamily: 'sans', atsScore: 96, tags: ['bangladesh'], description: 'Smart header for banks, NBFI, telecom and corporate offices in BD.', descriptionBn: 'বাংলাদেশের ব্যাংক, NBFI, টেলিকম ও কর্পোরেট অফিসের স্মার্ট হেডার।', hasPhoto: true, borderStyle: 'accent-top', recommended: false, bangladesh: true, showPersonalDetails: false, bestForEn: 'Best for bank, NBFI & corporate jobs', bestForBn: 'ব্যাংক, NBFI ও কর্পোরেট চাকরির জন্য' },
  { id: 'garments-textile', name: 'Garments & Textile', nameBn: 'গার্মেন্টস ও টেক্সটাইল', category: 'bangladesh', layout: 'two-column-left', primaryColor: '#9a3412', secondaryColor: '#f59e0b', fontFamily: 'sans', atsScore: 90, tags: ['bangladesh'], description: 'RMG-ready: merchandising, production, quality and compliance skills visible.', descriptionBn: 'গার্মেন্টসের জন্য তৈরি: মার্চেন্ডাইজিং, উৎপাদন, মান ও কমপ্লায়েন্স দক্ষতা স্পষ্ট।', hasPhoto: true, borderStyle: 'none', recommended: false, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for garments, textile & buying house', bestForBn: 'গার্মেন্টস, টেক্সটাইল ও বায়িং হাউসের জন্য' },
  { id: 'ngo-development', name: 'NGO & Development', nameBn: 'NGO ও উন্নয়ন', category: 'bangladesh', layout: 'single', primaryColor: '#0f766e', secondaryColor: '#65a30d', fontFamily: 'sans', atsScore: 95, tags: ['bangladesh'], description: 'For BRAC/NGO/development work: field experience, district coverage, training.', descriptionBn: 'BRAC/NGO/উন্নয়ন কাজের জন্য: মাঠ অভিজ্ঞতা, জেলা কভারেজ, প্রশিক্ষণ।', hasPhoto: true, borderStyle: 'thin', recommended: false, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for NGO & development sector jobs', bestForBn: 'NGO ও উন্নয়ন খাতের চাকরির জন্য' },
  { id: 'clean-professional', name: 'Clean Professional', nameBn: 'পরিষ্কার প্রফেশনাল', category: 'simple', layout: 'single', primaryColor: '#0f172a', secondaryColor: '#475569', fontFamily: 'sans', atsScore: 99, tags: ['simple'], description: 'Single column, clear headings, nothing a parser can misread.', descriptionBn: 'এক কলাম, স্পষ্ট শিরোনাম — ATS ভুল পড়তে পারবে না।', hasPhoto: false, borderStyle: 'none', recommended: true, bestForEn: 'Best for almost any job — safe first choice', bestForBn: 'প্রায় সব চাকরির জন্য — নিরাপদ প্রথম পছন্দ' },
  { id: 'simple-ats', name: 'Simple ATS', nameBn: 'সহজ ATS', category: 'simple', layout: 'compact-ats', primaryColor: '#111827', secondaryColor: '#374151', fontFamily: 'sans', atsScore: 100, tags: ['simple'], description: 'Strict monochrome single column built to pass applicant tracking systems.', descriptionBn: 'ATS পাস করার জন্য কঠোর সাদা-কালো এক কলাম।', hasPhoto: false, borderStyle: 'none', recommended: true, bestForEn: 'Best for online applications & big companies', bestForBn: 'অনলাইন আবেদন ও বড় কোম্পানির জন্য' },
  { id: 'classic-serif', name: 'Classic Serif', nameBn: 'ক্লাসিক সেরিফ', category: 'simple', layout: 'harvard-classic', primaryColor: '#1c1917', secondaryColor: '#57534e', fontFamily: 'serif', atsScore: 98, tags: ['simple'], description: 'Traditional serif format employers have trusted for decades.', descriptionBn: 'দশক ধরে নিয়োগকর্তাদের বিশ্বাসের ঐতিহ্যবাহী সেরিফ ফরম্যাট।', hasPhoto: false, borderStyle: 'none', recommended: false, bestForEn: 'Best for bank, govt & traditional offices', bestForBn: 'ব্যাংক, সরকারি ও ঐতিহ্যবাহী অফিসের জন্য' },
  { id: 'compact-one-page', name: 'Compact One Page', nameBn: 'এক পেজে সব', category: 'simple', layout: 'compact-ats', primaryColor: '#0f766e', secondaryColor: '#14b8a6', fontFamily: 'sans', atsScore: 96, tags: ['simple'], description: 'Dense but readable — fits a long history on a single page.', descriptionBn: 'ঘন কিন্তু পড়া যায় — লম্বা ইতিহাস এক পেজে।', hasPhoto: false, borderStyle: 'accent-top', recommended: false, bestForEn: 'Best when everything must fit one page', bestForBn: 'সবকিছু এক পেজে ধরাতে চাইলে' },
  { id: 'modern-blue', name: 'Modern Blue', nameBn: 'আধুনিক নীল', category: 'professional', layout: 'modern-header', primaryColor: '#1d4ed8', secondaryColor: '#38bdf8', fontFamily: 'sans', atsScore: 95, tags: ['professional'], description: 'Blue header band with photo — modern but still professional.', descriptionBn: 'ছবিসহ নীল হেডার — আধুনিক কিন্তু প্রফেশনাল।', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bestForEn: 'Best for office, IT & corporate jobs', bestForBn: 'অফিস, আইটি ও কর্পোরেট চাকরির জন্য' },
  { id: 'executive', name: 'Executive', nameBn: 'এক্সিকিউটিভ', category: 'professional', layout: 'single', primaryColor: '#111827', secondaryColor: '#b45309', fontFamily: 'serif', atsScore: 96, tags: ['professional'], description: 'Restrained dark-and-gold authority for experienced leaders.', descriptionBn: 'অভিজ্ঞ নেতাদের জন্য সংযত গাঢ়-সোনালি কর্তৃত্ব।', hasPhoto: false, borderStyle: 'frame', recommended: false, bestForEn: 'Best for senior & manager roles', bestForBn: 'সিনিয়র ও ম্যানেজার পদের জন্য' },
  { id: 'corporate-sidebar', name: 'Corporate Sidebar', nameBn: 'কর্পোরেট সাইডবার', category: 'professional', layout: 'two-column-left', primaryColor: '#1e3a8a', secondaryColor: '#64748b', fontFamily: 'sans', atsScore: 90, tags: ['professional'], description: 'Sidebar for contact and skills; note: two columns parse less reliably in ATS.', descriptionBn: 'যোগাযোগ ও দক্ষতার সাইডবার; দুই কলাম ATS-এ কম নির্ভরযোগ্য।', hasPhoto: true, borderStyle: 'none', recommended: false, bestForEn: 'Best to show skills beside experience', bestForBn: 'অভিজ্ঞতার পাশে দক্ষতা দেখাতে চাইলে' },
  { id: 'boxed-pro', name: 'Boxed Professional', nameBn: 'বক্স প্রফেশনাল', category: 'professional', layout: 'boxed', primaryColor: '#334155', secondaryColor: '#6366f1', fontFamily: 'sans', atsScore: 92, tags: ['professional'], description: 'Each section in its own tidy box — very easy to scan.', descriptionBn: 'প্রতিটি অংশ নিজের গোছানো বক্সে — দেখতে খুব সহজ।', hasPhoto: false, borderStyle: 'thin', recommended: false, bestForEn: 'Best for neat, sectioned information', bestForBn: 'গোছানো, ভাগ করা তথ্যের জন্য' },
  { id: 'creative-portfolio', name: 'Creative Portfolio', nameBn: 'সৃজনশীল পোর্টফোলিও', category: 'creative', layout: 'two-column-right', primaryColor: '#7c3aed', secondaryColor: '#ec4899', fontFamily: 'display', atsScore: 85, tags: ['creative'], description: 'Bold colour and sidebar — for humans reading first, not ATS portals.', descriptionBn: 'গাঢ় রঙ ও সাইডবার — মানুষের পড়ার জন্য, ATS পোর্টালের জন্য নয়।', hasPhoto: true, borderStyle: 'none', recommended: true, bestForEn: 'Best for designer & creative roles', bestForBn: 'ডিজাইনার ও সৃজনশীল কাজের জন্য' },
  { id: 'coral-studio', name: 'Coral Studio', nameBn: 'কোরাল স্টুডিও', category: 'creative', layout: 'modern-header', primaryColor: '#ea580c', secondaryColor: '#f59e0b', fontFamily: 'sans', atsScore: 88, tags: ['creative'], description: 'Warm coral header that stands out in a pile of CVs.', descriptionBn: 'উষ্ণ কোরাল হেডার যা সিভির ভিড়ে চোখে পড়ে।', hasPhoto: true, borderStyle: 'accent-top', recommended: false, bestForEn: 'Best for marketing & media jobs', bestForBn: 'মার্কেটিং ও মিডিয়া চাকরির জন্য' },
  { id: 'editorial-serif', name: 'Editorial Serif', nameBn: 'সম্পাদকীয় সেরিফ', category: 'creative', layout: 'harvard-classic', primaryColor: '#7f1d1d', secondaryColor: '#b45309', fontFamily: 'serif', atsScore: 90, tags: ['creative'], description: 'Magazine-style serif with generous, calm spacing.', descriptionBn: 'ম্যাগাজিন ধরনের সেরিফ, প্রশস্ত ও শান্ত ফাঁক।', hasPhoto: false, borderStyle: 'thin', recommended: false, bestForEn: 'Best for writing, teaching & culture', bestForBn: 'লেখালেখি, শিক্ষকতা ও সংস্কৃতির জন্য' },
  { id: 'student-fresher', name: 'Student Fresher', nameBn: 'ছাত্র ফ্রেশার', category: 'student', layout: 'single', primaryColor: '#047857', secondaryColor: '#10b981', fontFamily: 'sans', atsScore: 97, tags: ['student'], description: 'Education-first friendly layout when experience is still small.', descriptionBn: 'অভিজ্ঞতা কম থাকলে শিক্ষা-প্রথম বন্ধুত্বপূর্ণ লেআউট।', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bestForEn: 'Best for students & first jobs', bestForBn: 'ছাত্র ও প্রথম চাকরির জন্য' },
  { id: 'first-job', name: 'First Job', nameBn: 'প্রথম চাকরি', category: 'student', layout: 'modern-header', primaryColor: '#0284c7', secondaryColor: '#22d3ee', fontFamily: 'sans', atsScore: 94, tags: ['student'], description: 'Bright, simple header that highlights skills and education.', descriptionBn: 'উজ্জ্বল সহজ হেডার যা দক্ষতা ও শিক্ষা তুলে ধরে।', hasPhoto: true, borderStyle: 'none', recommended: false, bestForEn: 'Best for internship & entry level', bestForBn: 'ইন্টার্নশিপ ও এন্ট্রি-লেভেলের জন্য' },
  { id: 'bangla-academic', name: 'বাংলা অ্যাকাডেমিক (Bangla Academic)', nameBn: 'বাংলা অ্যাকাডেমিক', category: 'academic', layout: 'single', primaryColor: '#065f46', secondaryColor: '#b45309', fontFamily: 'bengali', atsScore: 95, tags: ['academic'], description: 'Designed for Bangla headings and academic applications.', descriptionBn: 'বাংলা শিরোনাম ও অ্যাকাডেমিক আবেদনের জন্য ডিজাইন করা।', hasPhoto: true, borderStyle: 'accent-top', recommended: true, outputLanguage: 'bn', bestForEn: 'Best for Bangla CVs & teaching', bestForBn: 'বাংলা CV ও শিক্ষকতার জন্য' },
  { id: 'academic-classic', name: 'Academic Classic', nameBn: 'অ্যাকাডেমিক ক্লাসিক', category: 'academic', layout: 'harvard-classic', primaryColor: '#1e3a8a', secondaryColor: '#475569', fontFamily: 'serif', atsScore: 97, tags: ['academic'], description: 'Harvard-style classic for education and publications.', descriptionBn: 'শিক্ষা ও প্রকাশনার জন্য হার্ভার্ড ধরনের ক্লাসিক।', hasPhoto: false, borderStyle: 'none', recommended: false, bestForEn: 'Best for university & research', bestForBn: 'বিশ্ববিদ্যালয় ও গবেষণার জন্য' },
  { id: 'researcher', name: 'Researcher', nameBn: 'গবেষক', category: 'academic', layout: 'timeline', primaryColor: '#0f766e', secondaryColor: '#2dd4bf', fontFamily: 'sans', atsScore: 93, tags: ['academic'], description: 'Timeline layout for projects, papers and milestones.', descriptionBn: 'প্রকল্প, পেপার ও মাইলস্টোনের টাইমলাইন লেআউট।', hasPhoto: false, borderStyle: 'thin', recommended: false, bestForEn: 'Best for research & project history', bestForBn: 'গবেষণা ও প্রজেক্টের ইতিহাসের জন্য' },
];

export const CATEGORY_LABELS: Record<TemplateCategory, { en: string; bn: string }> = {
  bangladesh: { en: '🇧🇩 Bangladesh', bn: '🇧🇩 বাংলাদেশ' },
  simple: { en: 'Simple & ATS', bn: 'সহজ ও ATS' },
  professional: { en: 'Professional', bn: 'প্রফেশনাল' },
  creative: { en: 'Creative', bn: 'সৃজনশীল' },
  student: { en: 'Student & Fresher', bn: 'ছাত্র ও ফ্রেশার' },
  academic: { en: 'Academic', bn: 'অ্যাকাডেমিক' },
};

/** Old (deleted) template ids → closest new template. Never crash/blank. */
const LEGACY_FALLBACK: [RegExp, string][] = [
  [/^minimal-white$/, 'clean-professional'],
  [/^timeline-pro$/, 'ngo-development'],
  [/^campus-simple$/, 'fresher-bangladesh'],
  [/^designer-bold$/, 'creative-portfolio'],
  [/^(corp|design26-corp)-/, 'clean-professional'],
  [/^(crea|design26-crea)-/, 'creative-portfolio'],
  [/^(it|design26-it)-/, 'modern-blue'],
  [/^design26-acad-/, 'bangla-academic'],
  [/^acad-/, 'academic-classic'],
];

export function resolveTemplate(id: string | undefined | null): CVTemplate {
  const exact = CV_TEMPLATES.find((t) => t.id === id);
  if (exact) return exact;
  if (id) {
    for (const [pattern, fallbackId] of LEGACY_FALLBACK) {
      if (pattern.test(id)) {
        const fb = CV_TEMPLATES.find((t) => t.id === fallbackId);
        if (fb) return fb;
      }
    }
  }
  return CV_TEMPLATES[0];
}

/** Apply a template to CV data — colours, font, photo, CV language
 * and whether the BD personal-details block shows. One place, all pickers.
 * Language is deterministic: Bangla templates (বাংলা সিভি / বাংলা
 * অ্যাকাডেমিক) set outputLanguage 'bn', every other template sets 'en',
 * so headings never stay in the previous template's language. The user
 * can still flip the CV Language toggle afterwards. */
/** Set by the editor when the user explicitly toggles the declaration
 * checkbox, so a template switch does not silently undo their choice. */
export type CVDataWithDeclarationFlag = CVData & { declarationUserSet?: boolean };

export function applyTemplate(data: CVData, template: CVTemplate): CVData {
  const declarationUserSet = (data as CVDataWithDeclarationFlag).declarationUserSet === true;
  return {
    ...data,
    selectedTemplateId: template.id,
    primaryColor: template.primaryColor,
    secondaryColor: template.secondaryColor,
    fontFamily: template.fontFamily,
    showPhoto: template.hasPhoto,
    outputLanguage: template.outputLanguage ?? 'en',
    // Explicit per-template default: BD templates that ask for the block
    // show it, every other template (incl. ATS) hides it — personal
    // details never leak across a template switch.
    showPersonalDetails: template.bangladesh ? (template.showPersonalDetails ?? true) : false,
    // Declaration is a BD govt/bank convention: on for BD templates, off
    // elsewhere — unless the user explicitly toggled it themselves.
    showDeclaration: declarationUserSet ? Boolean(data.showDeclaration) : Boolean(template.bangladesh),
  };
}
