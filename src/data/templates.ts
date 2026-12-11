import { CVTemplate, TemplateCategory } from '../types';

/** Curated CV templates — deliberately small (20).
 * Research: top builders win with few reviewed designs (Novoresume 16,
 * Zety 18 core) rather than hundreds of near-duplicates; single-column
 * clean layouts parse best in ATS, two-column/creative suits human readers.
 * Old saved CVs with deleted template ids fall back via resolveTemplate(). */
export const CV_TEMPLATES: CVTemplate[] = [
  { id: 'clean-professional', name: 'Clean Professional', category: 'simple', layout: 'single', primaryColor: '#0f172a', secondaryColor: '#475569', fontFamily: 'sans', atsScore: 99, tags: ['simple'], description: 'Single column, clear headings, nothing a parser can misread.', hasPhoto: false, borderStyle: 'none', recommended: true, bestForEn: 'Best for almost any job — safe first choice', bestForBn: 'প্রায় সব চাকরির জন্য — নিরাপদ প্রথম পছন্দ' },
  { id: 'simple-ats', name: 'Simple ATS', category: 'simple', layout: 'compact-ats', primaryColor: '#111827', secondaryColor: '#374151', fontFamily: 'sans', atsScore: 100, tags: ['simple'], description: 'Strict monochrome single column built to pass applicant tracking systems.', hasPhoto: false, borderStyle: 'none', recommended: true, bestForEn: 'Best for online applications & big companies', bestForBn: 'অনলাইন আবেদন ও বড় কোম্পানির জন্য' },
  { id: 'minimal-white', name: 'Minimal White', category: 'simple', layout: 'single', primaryColor: '#334155', secondaryColor: '#94a3b8', fontFamily: 'sans', atsScore: 97, tags: ['simple'], description: 'Quiet layout with hairline rules and generous spacing.', hasPhoto: false, borderStyle: 'thin', recommended: false, bestForEn: 'Best if you like lots of white space', bestForBn: 'যারা ফাঁকা, হালকা ডিজাইন পছন্দ করেন' },
  { id: 'classic-serif', name: 'Classic Serif', category: 'simple', layout: 'harvard-classic', primaryColor: '#1c1917', secondaryColor: '#57534e', fontFamily: 'serif', atsScore: 98, tags: ['simple'], description: 'Traditional serif format employers have trusted for decades.', hasPhoto: false, borderStyle: 'none', recommended: false, bestForEn: 'Best for bank, govt & traditional offices', bestForBn: 'ব্যাংক, সরকারি ও ঐতিহ্যবাহী অফিসের জন্য' },
  { id: 'compact-one-page', name: 'Compact One Page', category: 'simple', layout: 'compact-ats', primaryColor: '#0f766e', secondaryColor: '#14b8a6', fontFamily: 'sans', atsScore: 96, tags: ['simple'], description: 'Dense but readable — fits a long history on a single page.', hasPhoto: false, borderStyle: 'accent-top', recommended: false, bestForEn: 'Best when everything must fit one page', bestForBn: 'সবকিছু এক পেজে ধরাতে চাইলে' },
  { id: 'modern-blue', name: 'Modern Blue', category: 'professional', layout: 'modern-header', primaryColor: '#1d4ed8', secondaryColor: '#38bdf8', fontFamily: 'sans', atsScore: 95, tags: ['professional'], description: 'Blue header band with photo — modern but still professional.', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bestForEn: 'Best for office, IT & corporate jobs', bestForBn: 'অফিস, আইটি ও কর্পোরেট চাকরির জন্য' },
  { id: 'executive', name: 'Executive', category: 'professional', layout: 'single', primaryColor: '#111827', secondaryColor: '#b45309', fontFamily: 'serif', atsScore: 96, tags: ['professional'], description: 'Restrained dark-and-gold authority for experienced leaders.', hasPhoto: false, borderStyle: 'frame', recommended: false, bestForEn: 'Best for senior & manager roles', bestForBn: 'সিনিয়র ও ম্যানেজার পদের জন্য' },
  { id: 'corporate-sidebar', name: 'Corporate Sidebar', category: 'professional', layout: 'two-column-left', primaryColor: '#1e3a8a', secondaryColor: '#64748b', fontFamily: 'sans', atsScore: 90, tags: ['professional'], description: 'Sidebar for contact and skills; note: two columns parse less reliably in ATS.', hasPhoto: true, borderStyle: 'none', recommended: false, bestForEn: 'Best to show skills beside experience', bestForBn: 'অভিজ্ঞতার পাশে দক্ষতা দেখাতে চাইলে' },
  { id: 'timeline-pro', name: 'Timeline Pro', category: 'professional', layout: 'timeline', primaryColor: '#0369a1', secondaryColor: '#0ea5e9', fontFamily: 'sans', atsScore: 93, tags: ['professional'], description: 'Dated timeline makes your career path easy to follow.', hasPhoto: false, borderStyle: 'none', recommended: false, bestForEn: 'Best for a clear career story', bestForBn: 'ক্যারিয়ারের ধারাবাহিক গল্প দেখাতে' },
  { id: 'boxed-pro', name: 'Boxed Professional', category: 'professional', layout: 'boxed', primaryColor: '#334155', secondaryColor: '#6366f1', fontFamily: 'sans', atsScore: 92, tags: ['professional'], description: 'Each section in its own tidy box — very easy to scan.', hasPhoto: false, borderStyle: 'thin', recommended: false, bestForEn: 'Best for neat, sectioned information', bestForBn: 'গোছানো, ভাগ করা তথ্যের জন্য' },
  { id: 'creative-portfolio', name: 'Creative Portfolio', category: 'creative', layout: 'two-column-right', primaryColor: '#7c3aed', secondaryColor: '#ec4899', fontFamily: 'display', atsScore: 85, tags: ['creative'], description: 'Bold colour and sidebar — for humans reading first, not ATS portals.', hasPhoto: true, borderStyle: 'none', recommended: true, bestForEn: 'Best for designer & creative roles', bestForBn: 'ডিজাইনার ও সৃজনশীল কাজের জন্য' },
  { id: 'coral-studio', name: 'Coral Studio', category: 'creative', layout: 'modern-header', primaryColor: '#ea580c', secondaryColor: '#f59e0b', fontFamily: 'sans', atsScore: 88, tags: ['creative'], description: 'Warm coral header that stands out in a pile of CVs.', hasPhoto: true, borderStyle: 'accent-top', recommended: false, bestForEn: 'Best for marketing & media jobs', bestForBn: 'মার্কেটিং ও মিডিয়া চাকরির জন্য' },
  { id: 'designer-bold', name: 'Designer Bold', category: 'creative', layout: 'boxed', primaryColor: '#be123c', secondaryColor: '#7c3aed', fontFamily: 'display', atsScore: 84, tags: ['creative'], description: 'Strong colour blocks that show your design confidence.', hasPhoto: true, borderStyle: 'frame', recommended: false, bestForEn: 'Best when visual judgement is the job', bestForBn: 'যেখানে ডিজাইন বোঝাটাই কাজ' },
  { id: 'editorial-serif', name: 'Editorial Serif', category: 'creative', layout: 'harvard-classic', primaryColor: '#7f1d1d', secondaryColor: '#b45309', fontFamily: 'serif', atsScore: 90, tags: ['creative'], description: 'Magazine-style serif with generous, calm spacing.', hasPhoto: false, borderStyle: 'thin', recommended: false, bestForEn: 'Best for writing, teaching & culture', bestForBn: 'লেখালেখি, শিক্ষকতা ও সংস্কৃতির জন্য' },
  { id: 'student-fresher', name: 'Student Fresher', category: 'student', layout: 'single', primaryColor: '#047857', secondaryColor: '#10b981', fontFamily: 'sans', atsScore: 97, tags: ['student'], description: 'Education-first friendly layout when experience is still small.', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bestForEn: 'Best for students & first jobs', bestForBn: 'ছাত্র ও প্রথম চাকরির জন্য' },
  { id: 'first-job', name: 'First Job', category: 'student', layout: 'modern-header', primaryColor: '#0284c7', secondaryColor: '#22d3ee', fontFamily: 'sans', atsScore: 94, tags: ['student'], description: 'Bright, simple header that highlights skills and education.', hasPhoto: true, borderStyle: 'none', recommended: false, bestForEn: 'Best for internship & entry level', bestForBn: 'ইন্টার্নশিপ ও এন্ট্রি-লেভেলের জন্য' },
  { id: 'campus-simple', name: 'Campus Simple', category: 'student', layout: 'two-column-left', primaryColor: '#065f46', secondaryColor: '#6ee7b7', fontFamily: 'sans', atsScore: 89, tags: ['student'], description: 'Sidebar for skills and languages beside your studies.', hasPhoto: true, borderStyle: 'none', recommended: false, bestForEn: 'Best for campus & part-time roles', bestForBn: 'ক্যাম্পাস ও পার্ট-টাইম কাজের জন্য' },
  { id: 'bangla-academic', name: 'Bangla Academic', category: 'academic', layout: 'single', primaryColor: '#065f46', secondaryColor: '#b45309', fontFamily: 'bengali', atsScore: 95, tags: ['academic'], description: 'Designed for Bangla headings and academic applications.', hasPhoto: true, borderStyle: 'accent-top', recommended: true, bestForEn: 'Best for Bangla CVs & teaching', bestForBn: 'বাংলা CV ও শিক্ষকতার জন্য' },
  { id: 'academic-classic', name: 'Academic Classic', category: 'academic', layout: 'harvard-classic', primaryColor: '#1e3a8a', secondaryColor: '#475569', fontFamily: 'serif', atsScore: 97, tags: ['academic'], description: 'Harvard-style classic for education and publications.', hasPhoto: false, borderStyle: 'none', recommended: false, bestForEn: 'Best for university & research', bestForBn: 'বিশ্ববিদ্যালয় ও গবেষণার জন্য' },
  { id: 'researcher', name: 'Researcher', category: 'academic', layout: 'timeline', primaryColor: '#0f766e', secondaryColor: '#2dd4bf', fontFamily: 'sans', atsScore: 93, tags: ['academic'], description: 'Timeline layout for projects, papers and milestones.', hasPhoto: false, borderStyle: 'thin', recommended: false, bestForEn: 'Best for research & project history', bestForBn: 'গবেষণা ও প্রজেক্টের ইতিহাসের জন্য' },
];

export const CATEGORY_LABELS: Record<TemplateCategory, { en: string; bn: string }> = {
  simple: { en: 'Simple & ATS', bn: 'সহজ ও ATS' },
  professional: { en: 'Professional', bn: 'প্রফেশনাল' },
  creative: { en: 'Creative', bn: 'সৃজনশীল' },
  student: { en: 'Student & Fresher', bn: 'ছাত্র ও ফ্রেশার' },
  academic: { en: 'Academic', bn: 'অ্যাকাডেমিক' },
};

/** Old (deleted) template ids → closest new template. Never crash/blank. */
const LEGACY_FALLBACK: [RegExp, string][] = [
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
