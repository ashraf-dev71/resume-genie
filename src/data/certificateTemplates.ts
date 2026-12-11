import { CertificateTemplate } from '../types';

/** Curated certificate designs — deliberately small (15). Real certificates
 * are A4 landscape with a clear border, recipient name, achievement text,
 * date, seal and signature lines. Few clear designs beat dozens of
 * near-duplicates. Old ids fall back below. */
export const CERTIFICATE_CATEGORIES = [
  { id: 'all', label: 'All / সব' },
  { id: 'bangladesh', label: '🇧🇩 Bangladesh' },
  { id: 'academic', label: 'Academic Achievement' },
  { id: 'course', label: 'Course Completion' },
  { id: 'appreciation', label: 'Appreciation' },
  { id: 'participation', label: 'Participation' },
  { id: 'employee', label: 'Employee Award' },
  { id: 'sports', label: 'Sports' },
] as const;

export const CERTIFICATE_TEMPLATES: CertificateTemplate[] = [
  { id: 'annual-sports-bd', name: 'Annual Sports BD', category: 'bangladesh', layoutType: 'sports-championship', borderStyle: 'ribbon-frame', primaryColor: '#166534', secondaryColor: '#ca8a04', accentColor: '#f0fdf4', backgroundColor: '#fffef5', sealType: 'gold-sunburst', fontPairing: 'cinzel-academic', headerText: 'ANNUAL SPORTS', title: 'Certificate of Merit', description: 'School/college annual sports & cultural competition', tags: ['bangladesh'], recommended: true, bangladesh: true, bestForEn: 'Best for annual sports & cultural competition', bestForBn: 'বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতার জন্য' },
  { id: 'bangla-certificate', name: 'বাংলা সার্টিফিকেট', category: 'bangladesh', layoutType: 'classic-royal', borderStyle: 'double-gold', primaryColor: '#065f46', secondaryColor: '#b45309', accentColor: '#ecfdf5', backgroundColor: '#fffdf7', sealType: 'emerald-shield', fontPairing: 'classic-formal', headerText: 'সার্টিফিকেট', title: 'মেধা সনদপত্র', description: 'Full Bangla certificate with Bengali font', tags: ['bangladesh'], recommended: true, bangladesh: true, outputLanguage: 'bn', bestForEn: 'Best for Bangla-medium school/madrasa', bestForBn: 'বাংলা মাধ্যম স্কুল/মাদ্রাসার জন্য' },
  { id: 'madrasa-certificate', name: 'Madrasa Certificate', category: 'bangladesh', layoutType: 'academic-diploma', borderStyle: 'ornate-crest', primaryColor: '#14532d', secondaryColor: '#b45309', accentColor: '#f0fdf4', backgroundColor: '#fafaf9', sealType: 'emerald-shield', fontPairing: 'serif-regal', headerText: 'MADRASA', title: 'Certificate of Achievement', description: 'Dakhil/Alim merit, Quran competition & madrasa awards', tags: ['bangladesh'], recommended: false, bangladesh: true, bestForEn: 'Best for madrasa merit & Quran competition', bestForBn: 'মাদ্রাসার মেধা ও কুরআন প্রতিযোগিতার জন্য' },
  { id: 'ngo-training-bd', name: 'NGO Training BD', category: 'bangladesh', layoutType: 'corporate-sash', borderStyle: 'ribbon-frame', primaryColor: '#0f766e', secondaryColor: '#65a30d', accentColor: '#f0fdfa', backgroundColor: '#ffffff', sealType: 'emerald-shield', fontPairing: 'classic-formal', headerText: 'TRAINING', title: 'Certificate of Training', description: 'NGO/development training completion', tags: ['bangladesh'], recommended: false, bangladesh: true, bestForEn: 'Best for NGO & development training', bestForBn: 'NGO ও উন্নয়ন প্রশিক্ষণের জন্য' },
  { id: 'academic-achievement', name: 'Academic Merit BD', category: 'bangladesh', layoutType: 'academic-diploma', borderStyle: 'diploma-classic', primaryColor: '#1e3a8a', secondaryColor: '#ca8a04', accentColor: '#eff6ff', backgroundColor: '#ffffff', sealType: 'gold-sunburst', fontPairing: 'cinzel-academic', headerText: 'ACADEMIC ACHIEVEMENT', title: 'Certificate of Achievement', description: 'Best for exam and academic success', tags: ['academic'], recommended: true, bestForEn: 'Best for exam and academic success', bestForBn: 'পরীক্ষা ও শিক্ষাগত সাফল্যের জন্য' },
  { id: 'merit-award', name: 'Merit Award', category: 'academic', layoutType: 'classic-royal', borderStyle: 'double-gold', primaryColor: '#831843', secondaryColor: '#b45309', accentColor: '#fef3c7', backgroundColor: '#fffdf7', sealType: 'gold-sunburst', fontPairing: 'serif-regal', headerText: 'MERIT AWARD', title: 'Certificate of Merit', description: 'Best for top results and merit lists', tags: ['academic'], recommended: false, bestForEn: 'Best for top results and merit lists', bestForBn: 'সেরা ফলাফল ও মেধা তালিকার জন্য' },
  { id: 'graduation', name: 'Graduation', category: 'academic', layoutType: 'academic-diploma', borderStyle: 'ornate-crest', primaryColor: '#065f46', secondaryColor: '#b45309', accentColor: '#ecfdf5', backgroundColor: '#fafaf9', sealType: 'emerald-shield', fontPairing: 'serif-regal', headerText: 'GRADUATION', title: 'Diploma of Graduation', description: 'Best for graduation ceremonies', tags: ['academic'], recommended: false, bestForEn: 'Best for graduation ceremonies', bestForBn: 'সমাবর্তন অনুষ্ঠানের জন্য' },
  { id: 'course-completion', name: 'Course Completion BD', category: 'bangladesh', layoutType: 'modern-bauhaus', borderStyle: 'modern-geometric', primaryColor: '#1d4ed8', secondaryColor: '#0ea5e9', accentColor: '#eff6ff', backgroundColor: '#ffffff', sealType: 'sapphire-ribbon', fontPairing: 'playfair-modern', headerText: 'COURSE COMPLETION', title: 'Certificate of Completion', description: 'Best for finishing a course', tags: ['course'], recommended: true, bestForEn: 'Best for finishing a course', bestForBn: 'কোর্স শেষ করার জন্য' },
  { id: 'training-certificate', name: 'Training Certificate', category: 'course', layoutType: 'corporate-sash', borderStyle: 'ribbon-frame', primaryColor: '#0f766e', secondaryColor: '#14b8a6', accentColor: '#f0fdfa', backgroundColor: '#ffffff', sealType: 'emerald-shield', fontPairing: 'classic-formal', headerText: 'TRAINING', title: 'Certificate of Training', description: 'Best for workshops and training', tags: ['course'], recommended: false, bestForEn: 'Best for workshops and training', bestForBn: 'ওয়ার্কশপ ও প্রশিক্ষণের জন্য' },
  { id: 'appreciation', name: 'Appreciation BD', category: 'bangladesh', layoutType: 'botanical-ivy', borderStyle: 'botanical-ivy', primaryColor: '#166534', secondaryColor: '#ca8a04', accentColor: '#f0fdf4', backgroundColor: '#fffef5', sealType: 'gold-sunburst', fontPairing: 'playfair-modern', headerText: 'APPRECIATION', title: 'Certificate of Appreciation', description: 'Best for thanking helpers and volunteers', tags: ['appreciation'], recommended: true, bestForEn: 'Best for thanking helpers and volunteers', bestForBn: 'সাহায্যকারী ও স্বেচ্ছাসেবীদের ধন্যবাদের জন্য' },
  { id: 'participation', name: 'Participation BD', category: 'bangladesh', layoutType: 'youth-achievement', borderStyle: 'modern-geometric', primaryColor: '#7c3aed', secondaryColor: '#ec4899', accentColor: '#fdf4ff', backgroundColor: '#ffffff', sealType: 'silver-star', fontPairing: 'playfair-modern', headerText: 'PARTICIPATION', title: 'Certificate of Participation', description: 'Best for joining an event or competition', tags: ['participation'], recommended: true, bestForEn: 'Best for joining an event or competition', bestForBn: 'অনুষ্ঠান বা প্রতিযোগিতায় অংশগ্রহণের জন্য' },
  { id: 'employee-award', name: 'Employee Award BD', category: 'bangladesh', layoutType: 'corporate-sash', borderStyle: 'double-gold', primaryColor: '#111827', secondaryColor: '#b45309', accentColor: '#fef3c7', backgroundColor: '#ffffff', sealType: 'gold-sunburst', fontPairing: 'serif-regal', headerText: 'EMPLOYEE AWARD', title: 'Employee of the Month', description: 'Best for best employee awards', tags: ['employee'], recommended: true, bestForEn: 'Best for best employee awards', bestForBn: 'সেরা কর্মী পুরস্কারের জন্য' },
  { id: 'service-award', name: 'Service Award', category: 'employee', layoutType: 'classic-royal', borderStyle: 'royal-seal', primaryColor: '#334155', secondaryColor: '#94a3b8', accentColor: '#f8fafc', backgroundColor: '#ffffff', sealType: 'silver-star', fontPairing: 'classic-formal', headerText: 'SERVICE AWARD', title: 'Certificate of Service', description: 'Best for long service recognition', tags: ['employee'], recommended: false, bestForEn: 'Best for long service recognition', bestForBn: 'দীর্ঘ সেবার স্বীকৃতির জন্য' },
  { id: 'sports-champion', name: 'Sports Champion', category: 'sports', layoutType: 'sports-championship', borderStyle: 'ribbon-frame', primaryColor: '#b45309', secondaryColor: '#dc2626', accentColor: '#fef3c7', backgroundColor: '#fffbeb', sealType: 'bronze-medal', fontPairing: 'cinzel-academic', headerText: 'SPORTS', title: 'Certificate of Championship', description: 'Best for sports winners', tags: ['sports'], recommended: true, bestForEn: 'Best for sports winners', bestForBn: 'খেলাধুলায় বিজয়ীদের জন্য' },
  { id: 'sports-participation', name: 'Sports Participation', category: 'sports', layoutType: 'youth-achievement', borderStyle: 'modern-geometric', primaryColor: '#0369a1', secondaryColor: '#22c55e', accentColor: '#f0f9ff', backgroundColor: '#ffffff', sealType: 'silver-star', fontPairing: 'sans-tech', headerText: 'SPORTS', title: 'Certificate of Participation', description: 'Best for sports participants', tags: ['sports'], recommended: false, bestForEn: 'Best for sports participants', bestForBn: 'খেলাধুলায় অংশগ্রহণকারীদের জন্য' },
];

const LEGACY: [RegExp,string][] = [
  [/^online-course$/, 'course-completion'], [/^volunteer$/, 'appreciation'],
  [/^event-participation$/, 'participation'], [/^creative-award$/, 'participation'],
  [/^acad-cert-/, 'academic-achievement'], [/^course-cert-/, 'course-completion'],
  [/^apprec-cert-/, 'appreciation'], [/^corp-cert-/, 'employee-award'],
  [/^honor-cert-/, 'merit-award'], [/^sport-cert-/, 'sports-champion'],
  [/^tech-cert-/, 'online-course'], [/^art-cert-/, 'creative-award'],
];

/** Deleted template ids fall back to the closest new design — never blank. */
export function resolveCertificateTemplate(id: string | undefined | null): CertificateTemplate {
  const exact = CERTIFICATE_TEMPLATES.find((t) => t.id === id);
  if (exact) return exact;
  if (id) for (const [re, fb] of LEGACY) if (re.test(id)) return CERTIFICATE_TEMPLATES.find((t) => t.id === fb) || CERTIFICATE_TEMPLATES[0];
  return CERTIFICATE_TEMPLATES[0];
}
