import { IDCardTemplate } from '../types';

/** Curated ID card designs — deliberately small (15). Real ID cards are
 * CR80 (85.6x54mm), front = logo, photo, name, ID number, role/department;
 * back = validity, emergency contact, QR/barcode, signature. Few clear
 * designs beat dozens of near-duplicates. Old ids fall back below. */
export const ID_CARD_CATEGORIES = [
  { id: 'all', label: 'All / সব' },
  { id: 'bangladesh', label: '🇧🇩 Bangladesh' },
  { id: 'school', label: 'School & College' },
  { id: 'university', label: 'University' },
  { id: 'employee', label: 'Employee / Office' },
  { id: 'event', label: 'Event & Visitor' },
  { id: 'medical', label: 'Medical' },
  { id: 'modern', label: 'Modern' },
] as const;

export const ID_CARD_TEMPLATES: IDCardTemplate[] = [
  { id: 'madrasa-student-bd', name: 'Madrasa Student BD', category: 'bangladesh', layout: 'vertical', designType: 'university-classic', primaryColor: '#14532d', secondaryColor: '#65a30d', accentColor: '#d9f99d', headerStyle: 'curved', bgPattern: 'dots', borderStyle: 'rounded-2xl', badgeText: 'MADRASA STUDENT', description: 'Ebtedayee, Dakhil & Alim students', previewGradient: 'from-slate-800 to-slate-600', recommended: true, bangladesh: true, bestForEn: 'Best for madrasa students (Dakhil/Alim)', bestForBn: 'মাদ্রাসার ছাত্রদের জন্য (দাখিল/আলিম)' },
  { id: 'garments-worker-bd', name: 'Garments Worker BD', category: 'bangladesh', layout: 'vertical', designType: 'standard-corporate', primaryColor: '#9a3412', secondaryColor: '#f59e0b', accentColor: '#fde68a', headerStyle: 'gradient', bgPattern: 'none', borderStyle: 'rounded-2xl', badgeText: 'WORKER', description: 'RMG factory workers & staff', previewGradient: 'from-slate-800 to-slate-600', recommended: true, bangladesh: true, bestForEn: 'Best for garments factory workers & staff', bestForBn: 'গার্মেন্টস কারখানার শ্রমিক ও স্টাফদের জন্য' },
  { id: 'coaching-centre-bd', name: 'Coaching Centre BD', category: 'bangladesh', layout: 'horizontal', designType: 'horizontal-campus', primaryColor: '#be123c', secondaryColor: '#f59e0b', accentColor: '#fde68a', headerStyle: 'split-vertical', bgPattern: 'none', borderStyle: 'rounded-xl', badgeText: 'COACHING STUDENT', description: 'Coaching & admission-test students', previewGradient: 'from-slate-800 to-slate-600', recommended: false, bangladesh: true, bestForEn: 'Best for coaching centre students', bestForBn: 'কোচিং সেন্টারের ছাত্রদের জন্য' },
  { id: 'bangla-id-bd', name: 'বাংলা আইডি কার্ড', category: 'bangladesh', layout: 'vertical', designType: 'university-classic', primaryColor: '#065f46', secondaryColor: '#d97706', accentColor: '#fde68a', headerStyle: 'gradient', bgPattern: 'dots', borderStyle: 'rounded-2xl', badgeText: 'পরিচয়পত্র', description: 'Bangla-first card for school, madrasa & local institutes', previewGradient: 'from-slate-800 to-slate-600', recommended: false, bangladesh: true, bestForEn: 'Best for Bangla-medium institutes', bestForBn: 'বাংলা মাধ্যম প্রতিষ্ঠানের জন্য' },
  { id: 'school-student', name: 'School Student BD', category: 'bangladesh', layout: 'vertical', designType: 'university-classic', primaryColor: '#047857', secondaryColor: '#10b981', accentColor: '#6ee7b7', headerStyle: 'gradient', bgPattern: 'dots', borderStyle: 'rounded-2xl', badgeText: 'STUDENT', description: 'Best for school students', previewGradient: 'from-slate-800 to-slate-600', recommended: true, bestForEn: 'Best for school students', bestForBn: 'স্কুলের ছাত্রদের জন্য' },
  { id: 'college-student', name: 'College Student BD', category: 'bangladesh', layout: 'vertical', designType: 'university-classic', primaryColor: '#7c3aed', secondaryColor: '#a855f7', accentColor: '#e9d5ff', headerStyle: 'curved', bgPattern: 'dots', borderStyle: 'rounded-2xl', badgeText: 'COLLEGE STUDENT', description: 'Best for college students', previewGradient: 'from-slate-800 to-slate-600', recommended: false, bestForEn: 'Best for college students', bestForBn: 'কলেজের ছাত্রদের জন্য' },
  { id: 'university-student', name: 'University Student BD', category: 'bangladesh', layout: 'vertical', designType: 'university-classic', primaryColor: '#1e3a8a', secondaryColor: '#0284c7', accentColor: '#38bdf8', headerStyle: 'gradient', bgPattern: 'grid', borderStyle: 'rounded-2xl', badgeText: 'UNIVERSITY STUDENT', description: 'Best for university students', previewGradient: 'from-slate-800 to-slate-600', recommended: true, bestForEn: 'Best for university students', bestForBn: 'বিশ্ববিদ্যালয়ের ছাত্রদের জন্য' },
  { id: 'teacher-staff', name: 'Teacher / Staff BD', category: 'bangladesh', layout: 'vertical', designType: 'standard-corporate', primaryColor: '#065f46', secondaryColor: '#059669', accentColor: '#a7f3d0', headerStyle: 'badge-top', bgPattern: 'none', borderStyle: 'rounded-2xl', badgeText: 'TEACHER', description: 'Best for teachers and institute staff', previewGradient: 'from-slate-800 to-slate-600', recommended: false, bestForEn: 'Best for teachers and institute staff', bestForBn: 'শিক্ষক ও প্রতিষ্ঠানের কর্মীদের জন্য' },
  { id: 'employee-office', name: 'Office Employee BD', category: 'bangladesh', layout: 'vertical', designType: 'standard-corporate', primaryColor: '#0f172a', secondaryColor: '#2563eb', accentColor: '#60a5fa', headerStyle: 'gradient', bgPattern: 'grid', borderStyle: 'rounded-2xl', badgeText: 'EMPLOYEE', description: 'Best for office employees', previewGradient: 'from-slate-800 to-slate-600', recommended: true, bestForEn: 'Best for office employees', bestForBn: 'অফিস কর্মীদের জন্য' },
  { id: 'employee-horizontal', name: 'Employee Horizontal', category: 'employee', layout: 'horizontal', designType: 'horizontal-dualcol', primaryColor: '#111827', secondaryColor: '#d97706', accentColor: '#fbbf24', headerStyle: 'split-vertical', bgPattern: 'none', borderStyle: 'rounded-xl', badgeText: 'STAFF', description: 'Best for corporate staff cards', previewGradient: 'from-slate-800 to-slate-600', recommended: false, bestForEn: 'Best for corporate staff cards', bestForBn: 'কর্পোরেট স্টাফ কার্ডের জন্য' },
  { id: 'executive-id', name: 'Executive ID', category: 'employee', layout: 'vertical', designType: 'executive-smartchip', primaryColor: '#1c1917', secondaryColor: '#b45309', accentColor: '#f59e0b', headerStyle: 'frame', bgPattern: 'none', borderStyle: 'rounded-2xl', badgeText: 'EXECUTIVE', description: 'Best for managers and executives', previewGradient: 'from-slate-800 to-slate-600', recommended: false, bestForEn: 'Best for managers and executives', bestForBn: 'ম্যানেজার ও নির্বাহীদের জন্য' },
  { id: 'event-visitor', name: 'Event / Visitor BD', category: 'bangladesh', layout: 'vertical', designType: 'conference-vip', primaryColor: '#be123c', secondaryColor: '#f43f5e', accentColor: '#fda4af', headerStyle: 'badge-top', bgPattern: 'dots', borderStyle: 'rounded-2xl', badgeText: 'VISITOR', description: 'Best for events and visitors', previewGradient: 'from-slate-800 to-slate-600', recommended: true, bestForEn: 'Best for events and visitors', bestForBn: 'অনুষ্ঠান ও দর্শনার্থীদের জন্য' },
  { id: 'medical-staff', name: 'Medical Staff', category: 'medical', layout: 'vertical', designType: 'medical-emergency', primaryColor: '#0e7490', secondaryColor: '#06b6d4', accentColor: '#a5f3fc', headerStyle: 'gradient', bgPattern: 'none', borderStyle: 'rounded-2xl', badgeText: 'MEDICAL STAFF', description: 'Best for hospital and clinic staff', previewGradient: 'from-slate-800 to-slate-600', recommended: true, bestForEn: 'Best for hospital and clinic staff', bestForBn: 'হাসপাতাল ও ক্লিনিক কর্মীদের জন্য' },
  { id: 'doctor-id', name: 'Doctor ID', category: 'medical', layout: 'horizontal', designType: 'medical-emergency', primaryColor: '#155e75', secondaryColor: '#0891b2', accentColor: '#67e8f9', headerStyle: 'split-vertical', bgPattern: 'none', borderStyle: 'rounded-xl', badgeText: 'DOCTOR', description: 'Best for doctors', previewGradient: 'from-slate-800 to-slate-600', recommended: false, bestForEn: 'Best for doctors', bestForBn: 'ডাক্তারদের জন্য' },
  { id: 'modern-tech', name: 'Modern Tech', category: 'modern', layout: 'vertical', designType: 'tech-silicon', primaryColor: '#0f172a', secondaryColor: '#6366f1', accentColor: '#a855f7', headerStyle: 'cyber', bgPattern: 'circuit', borderStyle: 'rounded-2xl', badgeText: 'TECH TEAM', description: 'Best for IT and startup teams', previewGradient: 'from-slate-800 to-slate-600', recommended: true, bestForEn: 'Best for IT and startup teams', bestForBn: 'আইটি ও স্টার্টআপ দলের জন্য' },
];

const LEGACY: [RegExp,string][] = [
  [/^school-horizontal$/, 'school-student'], [/^university-horizontal$/, 'university-student'],
  [/^conference-pass$/, 'event-visitor'], [/^minimal-clean$/, 'employee-office'],
  [/^sch-id-/, 'school-student'], [/^univ-id-/, 'university-student'],
  [/^corp-id-/, 'employee-office'], [/^event-id-/, 'event-visitor'],
  [/^med-id-/, 'medical-staff'], [/^tech-id-/, 'modern-tech'],
  [/^mini-id-/, 'minimal-clean'], [/^sec-id-/, 'executive-id'],
];

/** Deleted template ids fall back to the closest new design — never blank. */
export function resolveIDTemplate(id: string | undefined | null): IDCardTemplate {
  const exact = ID_CARD_TEMPLATES.find((t) => t.id === id);
  if (exact) return exact;
  if (id) for (const [re, fb] of LEGACY) if (re.test(id)) return ID_CARD_TEMPLATES.find((t) => t.id === fb) || ID_CARD_TEMPLATES[0];
  return ID_CARD_TEMPLATES[0];
}
