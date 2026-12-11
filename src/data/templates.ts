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
  { id: 'bdjobs-professional', name: 'BDJobs Professional', category: 'bangladesh', layout: 'single', primaryColor: '#065f46', secondaryColor: '#059669', fontFamily: 'sans', atsScore: 96, tags: ['bangladesh'], description: 'Bangladesh standard: photo, personal details, education with board & GPA, references.', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for BDJobs & most jobs in Bangladesh', bestForBn: 'BDJobs ও বাংলাদেশের বেশিরভাগ চাকরির জন্য' },
  { id: 'bangladesh-govt-job', name: 'Bangladesh Govt Job', category: 'bangladesh', layout: 'harvard-classic', primaryColor: '#14532d', secondaryColor: '#b45309', fontFamily: 'serif', atsScore: 94, tags: ['bangladesh'], description: 'Formal traditional format for government, BCS biodata style and public offices.', hasPhoto: true, borderStyle: 'frame', recommended: true, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for government & BCS-style applications', bestForBn: 'সরকারি চাকরি ও BCS ধরনের আবেদনের জন্য' },
  { id: 'bangla-cv', name: 'বাংলা সিভি (Bangla CV)', category: 'bangladesh', layout: 'single', primaryColor: '#065f46', secondaryColor: '#d97706', fontFamily: 'bengali', atsScore: 92, tags: ['bangladesh'], description: 'Full Bangla headings and font, personal details and declaration included.', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bangladesh: true, showPersonalDetails: true, outputLanguage: 'bn', bestForEn: 'Best when the circular asks for a Bangla CV', bestForBn: 'বিজ্ঞপ্তিতে বাংলা CV চাইলে এটাই সেরা' },
  { id: 'fresher-bangladesh', name: 'Fresher Bangladesh', category: 'bangladesh', layout: 'single', primaryColor: '#047857', secondaryColor: '#0ea5e9', fontFamily: 'sans', atsScore: 97, tags: ['bangladesh'], description: 'Education-first one page for BD freshers: SSC/HSC results up front.', hasPhoto: true, borderStyle: 'none', recommended: true, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for freshers & first job in BD', bestForBn: 'ফ্রেশার ও প্রথম চাকরির জন্য' },
  { id: 'teacher-bd', name: 'Teacher (BD)', category: 'bangladesh', layout: 'single', primaryColor: '#166534', secondaryColor: '#65a30d', fontFamily: 'sans', atsScore: 95, tags: ['bangladesh'], description: 'For school, college and madrasa teaching posts; training and subjects clear.', hasPhoto: true, borderStyle: 'thin', recommended: false, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for school/college/madrasa teachers', bestForBn: 'স্কুল, কলেজ ও মাদ্রাসা শিক্ষকদের জন্য' },
  { id: 'bank-corporate-bd', name: 'Bank & Corporate BD', category: 'bangladesh', layout: 'modern-header', primaryColor: '#1e3a8a', secondaryColor: '#0ea5e9', fontFamily: 'sans', atsScore: 96, tags: ['bangladesh'], description: 'Smart header for banks, NBFI, telecom and corporate offices in BD.', hasPhoto: true, borderStyle: 'accent-top', recommended: false, bangladesh: true, showPersonalDetails: false, bestForEn: 'Best for bank, NBFI & corporate jobs', bestForBn: 'ব্যাংক, NBFI ও কর্পোরেট চাকরির জন্য' },
  { id: 'garments-textile', name: 'Garments & Textile', category: 'bangladesh', layout: 'two-column-left', primaryColor: '#9a3412', secondaryColor: '#f59e0b', fontFamily: 'sans', atsScore: 90, tags: ['bangladesh'], description: 'RMG-ready: merchandising, production, quality and compliance skills visible.', hasPhoto: true, borderStyle: 'none', recommended: false, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for garments, textile & buying house', bestForBn: 'গার্মেন্টস, টেক্সটাইল ও বায়িং হাউসের জন্য' },
  { id: 'ngo-development', name: 'NGO & Development', category: 'bangladesh', layout: 'single', primaryColor: '#0f766e', secondaryColor: '#65a30d', fontFamily: 'sans', atsScore: 95, tags: ['bangladesh'], description: 'For BRAC/NGO/development work: field experience, district coverage, training.', hasPhoto: true, borderStyle: 'thin', recommended: false, bangladesh: true, showPersonalDetails: true, bestForEn: 'Best for NGO & development sector jobs', bestForBn: 'NGO ও উন্নয়ন খাতের চাকরির জন্য' },
  { id: 'clean-professional', name: 'Clean Professional', category: 'simple', layout: 'single', primaryColor: '#0f172a', secondaryColor: '#475569', fontFamily: 'sans', atsScore: 99, tags: ['simple'], description: 'Single column, clear headings, nothing a parser can misread.', hasPhoto: false, borderStyle: 'none', recommended: true, bestForEn: 'Best for almost any job — safe first choice', bestForBn: 'প্রায় সব চাকরির জন্য — নিরাপদ প্রথম পছন্দ' },
  { id: 'simple-ats', name: 'Simple ATS', category: 'simple', layout: 'compact-ats', primaryColor: '#111827', secondaryColor: '#374151', fontFamily: 'sans', atsScore: 100, tags: ['simple'], description: 'Strict monochrome single column built to pass applicant tracking systems.', hasPhoto: false, borderStyle: 'none', recommended: true, bestForEn: 'Best for online applications & big companies', bestForBn: 'অনলাইন আবেদন ও বড় কোম্পানির জন্য' },
  { id: 'classic-serif', name: 'Classic Serif', category: 'simple', layout: 'harvard-classic', primaryColor: '#1c1917', secondaryColor: '#57534e', fontFamily: 'serif', atsScore: 98, tags: ['simple'], description: 'Traditional serif format employers have trusted for decades.', hasPhoto: false, borderStyle: 'none', recommended: false, bestForEn: 'Best for bank, govt & traditional offices', bestForBn: 'ব্যাংক, সরকারি ও ঐতিহ্যবাহী অফিসের জন্য' },
  { id: 'compact-one-page', name: 'Compact One Page', category: 'simple', layout: 'compact-ats', primaryColor: '#0f766e', secondaryColor: '#14b8a6', fontFamily: 'sans', atsScore: 96, tags: ['simple'], description: 'Dense but readable — fits a long history on a single page.', hasPhoto: false, borderStyle: 'accent-top', recommended: false, bestForEn: 'Best when everything must fit one page', bestForBn: 'সবকিছু এক পেজে ধরাতে চাইলে' },
  { id: 'modern-blue', name: 'Modern Blue', category: 'professional', layout: 'modern-header', primaryColor: '#1d4ed8', secondaryColor: '#38bdf8', fontFamily: 'sans', atsScore: 95, tags: ['professional'], description: 'Blue header band with photo — modern but still professional.', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bestForEn: 'Best for office, IT & corporate jobs', bestForBn: 'অফিস, আইটি ও কর্পোরেট চাকরির জন্য' },
  { id: 'executive', name: 'Executive', category: 'professional', layout: 'single', primaryColor: '#111827', secondaryColor: '#b45309', fontFamily: 'serif', atsScore: 96, tags: ['professional'], description: 'Restrained dark-and-gold authority for experienced leaders.', hasPhoto: false, borderStyle: 'frame', recommended: false, bestForEn: 'Best for senior & manager roles', bestForBn: 'সিনিয়র ও ম্যানেজার পদের জন্য' },
  { id: 'corporate-sidebar', name: 'Corporate Sidebar', category: 'professional', layout: 'two-column-left', primaryColor: '#1e3a8a', secondaryColor: '#64748b', fontFamily: 'sans', atsScore: 90, tags: ['professional'], description: 'Sidebar for contact and skills; note: two columns parse less reliably in ATS.', hasPhoto: true, borderStyle: 'none', recommended: false, bestForEn: 'Best to show skills beside experience', bestForBn: 'অভিজ্ঞতার পাশে দক্ষতা দেখাতে চাইলে' },
  { id: 'boxed-pro', name: 'Boxed Professional', category: 'professional', layout: 'boxed', primaryColor: '#334155', secondaryColor: '#6366f1', fontFamily: 'sans', atsScore: 92, tags: ['professional'], description: 'Each section in its own tidy box — very easy to scan.', hasPhoto: false, borderStyle: 'thin', recommended: false, bestForEn: 'Best for neat, sectioned information', bestForBn: 'গোছানো, ভাগ করা তথ্যের জন্য' },
  { id: 'creative-portfolio', name: 'Creative Portfolio', category: 'creative', layout: 'two-column-right', primaryColor: '#7c3aed', secondaryColor: '#ec4899', fontFamily: 'display', atsScore: 85, tags: ['creative'], description: 'Bold colour and sidebar — for humans reading first, not ATS portals.', hasPhoto: true, borderStyle: 'none', recommended: true, bestForEn: 'Best for designer & creative roles', bestForBn: 'ডিজাইনার ও সৃজনশীল কাজের জন্য' },
  { id: 'coral-studio', name: 'Coral Studio', category: 'creative', layout: 'modern-header', primaryColor: '#ea580c', secondaryColor: '#f59e0b', fontFamily: 'sans', atsScore: 88, tags: ['creative'], description: 'Warm coral header that stands out in a pile of CVs.', hasPhoto: true, borderStyle: 'accent-top', recommended: false, bestForEn: 'Best for marketing & media jobs', bestForBn: 'মার্কেটিং ও মিডিয়া চাকরির জন্য' },
  { id: 'editorial-serif', name: 'Editorial Serif', category: 'creative', layout: 'harvard-classic', primaryColor: '#7f1d1d', secondaryColor: '#b45309', fontFamily: 'serif', atsScore: 90, tags: ['creative'], description: 'Magazine-style serif with generous, calm spacing.', hasPhoto: false, borderStyle: 'thin', recommended: false, bestForEn: 'Best for writing, teaching & culture', bestForBn: 'লেখালেখি, শিক্ষকতা ও সংস্কৃতির জন্য' },
  { id: 'student-fresher', name: 'Student Fresher', category: 'student', layout: 'single', primaryColor: '#047857', secondaryColor: '#10b981', fontFamily: 'sans', atsScore: 97, tags: ['student'], description: 'Education-first friendly layout when experience is still small.', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bestForEn: 'Best for students & first jobs', bestForBn: 'ছাত্র ও প্রথম চাকরির জন্য' },
  { id: 'first-job', name: 'First Job', category: 'student', layout: 'modern-header', primaryColor: '#0284c7', secondaryColor: '#22d3ee', fontFamily: 'sans', atsScore: 94, tags: ['student'], description: 'Bright, simple header that highlights skills and education.', hasPhoto: true, borderStyle: 'none', recommended: false, bestForEn: 'Best for internship & entry level', bestForBn: 'ইন্টার্নশিপ ও এন্ট্রি-লেভেলের জন্য' },
  { id: 'bangla-academic', name: 'Bangla Academic', category: 'academic', layout: 'single', primaryColor: '#065f46', secondaryColor: '#b45309', fontFamily: 'bengali', atsScore: 95, tags: ['academic'], description: 'Designed for Bangla headings and academic applications.', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bestForEn: 'Best for Bangla CVs & teaching', bestForBn: 'বাংলা CV ও শিক্ষকতার জন্য' },
  { id: 'academic-classic', name: 'Academic Classic', category: 'academic', layout: 'harvard-classic', primaryColor: '#1e3a8a', secondaryColor: '#475569', fontFamily: 'serif', atsScore: 97, tags: ['academic'], description: 'Harvard-style classic for education and publications.', hasPhoto: false, borderStyle: 'none', recommended: false, bestForEn: 'Best for university & research', bestForBn: 'বিশ্ববিদ্যালয় ও গবেষণার জন্য' },
  { id: 'researcher', name: 'Researcher', category: 'academic', layout: 'timeline', primaryColor: '#0f766e', secondaryColor: '#2dd4bf', fontFamily: 'sans', atsScore: 93, tags: ['academic'], description: 'Timeline layout for projects, papers and milestones.', hasPhoto: false, borderStyle: 'thin', recommended: false, bestForEn: 'Best for research & project history', bestForBn: 'গবেষণা ও প্রজেক্টের ইতিহাসের জন্য' },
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

/** Apply a template to CV data — colours, font, photo, heading language
 * and whether the BD personal-details block shows. One place, all pickers. */
export function applyTemplate(data: CVData, template: CVTemplate): CVData {
  return {
    ...data,
    selectedTemplateId: template.id,
    primaryColor: template.primaryColor,
    secondaryColor: template.secondaryColor,
    fontFamily: template.fontFamily,
    showPhoto: template.hasPhoto,
    outputLanguage: template.outputLanguage ?? data.outputLanguage ?? 'en',
    showPersonalDetails: template.showPersonalDetails ?? data.showPersonalDetails ?? false,
    showDeclaration: template.bangladesh ? true : data.showDeclaration,
  };
}
