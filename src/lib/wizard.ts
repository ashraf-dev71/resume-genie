import type { CVData, Language } from '../types';

/** Guided CV wizard logic — pure & testable. No storage, no React. */

export type WizardStepId =
  | 'profile' | 'summary' | 'experience' | 'education'
  | 'skills' | 'more' | 'design' | 'download';

export const WIZARD_STEPS: WizardStepId[] = [
  'profile', 'summary', 'experience', 'education', 'skills', 'more', 'design', 'download',
];

/** Which CVEditor accordion sections each wizard step shows. */
export const STEP_SECTIONS: Record<WizardStepId, string[]> = {
  profile: ['profile'],
  summary: ['summary'],
  experience: ['experience'],
  education: ['education'],
  skills: ['skills'],
  more: ['projects', 'certifications', 'languages'],
  design: [],
  download: [],
};

export const OPTIONAL_STEPS: WizardStepId[] = ['summary', 'experience', 'more'];

const filled = (v?: string) => Boolean(v && v.trim());

/** Is a step "done enough" to show a checkmark? */
export function stepComplete(step: WizardStepId, data: CVData): boolean {
  const p = data.profile;
  switch (step) {
    case 'profile':
      return filled(p.fullName) && filled(p.jobTitle) && filled(p.email) && filled(p.phone);
    case 'summary':
      return data.summary.trim().split(/\s+/).filter(Boolean).length >= 15;
    case 'experience':
      return data.experiences.some((e) => filled(e.title) && e.bullets.some((b) => filled(b)));
    case 'education':
      return data.educations.some((e) => filled(e.institution) && filled(e.degree));
    case 'skills':
      return data.skillCategories.reduce((n, c) => n + c.skills.filter((s) => filled(s)).length, 0) >= 4;
    case 'more':
      return data.projects.length + data.certifications.length + data.languages.length + data.customSections.length > 0;
    case 'design':
      return filled(data.selectedTemplateId);
    case 'download':
      return stepComplete('profile', data) && (stepComplete('experience', data) || stepComplete('education', data));
    default:
      return false;
  }
}

export function wizardProgress(data: CVData): { done: number; total: number; pct: number } {
  const core = WIZARD_STEPS.filter((s) => s !== 'download');
  const done = core.filter((s) => stepComplete(s, data)).length;
  return { done, total: core.length, pct: Math.round((done / core.length) * 100) };
}

/** Clamp any stored/requested step index into range. */
export function clampStep(index: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.min(WIZARD_STEPS.length - 1, Math.max(0, Math.floor(index)));
}

/** Mostly-empty = safe to offer "start with sample" prominently. */
export function isMostlyEmptyCV(data: CVData): boolean {
  const p = data.profile;
  const signals = [
    filled(p.fullName), filled(p.email), filled(data.summary),
    data.experiences.length > 0, data.educations.length > 0,
    data.skillCategories.some((c) => c.skills.some((s) => filled(s))),
  ].filter(Boolean).length;
  return signals <= 1;
}

export interface ProfessionSample {
  id: string;
  labelEn: string;
  labelBn: string;
  jobTitleEn: string;
  jobTitleBn: string;
  summaryEn: string;
  summaryBn: string;
  skills: string[];
  bulletsEn: string[];
  bulletsBn: string[];
}

export const PROFESSION_SAMPLES: ProfessionSample[] = [
  {
    id: 'student', labelEn: 'Student / Fresher', labelBn: 'ছাত্র / ফ্রেশার',
    jobTitleEn: 'Fresh Graduate', jobTitleBn: 'নতুন গ্র্যাজুয়েট',
    summaryEn: 'Motivated fresh graduate eager to start my career. Quick learner with strong communication skills, basic computer knowledge and experience from academic projects and volunteer work. Looking for an entry-level opportunity to grow and contribute.',
    summaryBn: 'কর্মজীবন শুরু করতে আগ্রহী উদ্যমী নতুন গ্র্যাজুয়েট। দ্রুত শিখতে পারি, যোগাযোগ দক্ষতা ভালো, কম্পিউটারের মৌলিক জ্ঞান আছে এবং পড়াশোনার প্রজেক্ট ও স্বেচ্ছাসেবী কাজের অভিজ্ঞতা আছে। শেখা ও অবদান রাখার জন্য এন্ট্রি-লেভেল সুযোগ খুঁজছি।',
    skills: ['Microsoft Word', 'Microsoft Excel', 'Email & Internet', 'Communication', 'Teamwork', 'Time Management'],
    bulletsEn: ['Completed academic projects and presented findings to teachers and classmates', 'Volunteered in campus events and helped organise programmes for 100+ students', 'Maintained good academic results while learning computer skills'],
    bulletsBn: ['পড়াশোনার প্রজেক্ট সম্পন্ন করে শিক্ষক ও সহপাঠীদের সামনে উপস্থাপন করেছি', 'ক্যাম্পাসের অনুষ্ঠানে স্বেচ্ছাসেবী হিসেবে ১০০+ ছাত্রের প্রোগ্রাম আয়োজনে সাহায্য করেছি', 'কম্পিউটার দক্ষতা শেখার পাশাপাশি ভালো ফলাফল বজায় রেখেছি'],
  },
  {
    id: 'teacher', labelEn: 'Teacher', labelBn: 'শিক্ষক',
    jobTitleEn: 'School Teacher', jobTitleBn: 'স্কুল শিক্ষক',
    summaryEn: 'Dedicated teacher who makes lessons simple and interesting for every student. Experienced in lesson planning, classroom management and helping weak students improve through extra care and regular assessment.',
    summaryBn: 'নিবেদিত শিক্ষক, প্রতিটি ছাত্রের জন্য পাঠ সহজ ও আকর্ষণীয় করে তুলি। পাঠ পরিকল্পনা, শ্রেণিকক্ষ পরিচালনা এবং দুর্বল ছাত্রদের যত্ন ও নিয়মিত মূল্যায়নের মাধ্যমে উন্নতিতে অভিজ্ঞ।',
    skills: ['Lesson Planning', 'Classroom Management', 'Student Assessment', 'Communication', 'Microsoft PowerPoint', 'Patience & Care'],
    bulletsEn: ['Taught classes of 40+ students and improved average exam results', 'Prepared lesson plans, worksheets and monthly assessments', 'Held extra classes for weak students before examinations'],
    bulletsBn: ['৪০+ ছাত্রের ক্লাস নিয়েছি এবং গড় পরীক্ষার ফলাফল উন্নত করেছি', 'পাঠ পরিকল্পনা, ওয়ার্কশিট ও মাসিক মূল্যায়ন তৈরি করেছি', 'পরীক্ষার আগে দুর্বল ছাত্রদের জন্য অতিরিক্ত ক্লাস নিয়েছি'],
  },
  {
    id: 'it', labelEn: 'IT / Developer', labelBn: 'আইটি / ডেভেলপার',
    jobTitleEn: 'Software Developer', jobTitleBn: 'সফটওয়্যার ডেভেলপার',
    summaryEn: 'Software developer skilled in building fast, user-friendly web applications. Strong in problem solving, clean code and teamwork. Built and maintained projects used by real users, with focus on performance and reliability.',
    summaryBn: 'দ্রুত ও ব্যবহারবান্ধব ওয়েব অ্যাপ্লিকেশন তৈরিতে দক্ষ সফটওয়্যার ডেভেলপার। সমস্যা সমাধান, পরিষ্কার কোড ও দলগত কাজে শক্তিশালী। বাস্তব ব্যবহারকারীদের জন্য প্রজেক্ট তৈরি ও রক্ষণাবেক্ষণ করেছি, পারফরম্যান্স ও নির্ভরযোগ্যতায় জোর দিয়ে।',
    skills: ['JavaScript', 'React', 'HTML & CSS', 'Git & GitHub', 'REST API', 'Problem Solving'],
    bulletsEn: ['Built responsive web applications used by real customers', 'Fixed bugs and improved page loading speed', 'Worked with designers and teammates using Git and code reviews'],
    bulletsBn: ['বাস্তব গ্রাহকদের ব্যবহৃত রেসপন্সিভ ওয়েব অ্যাপ্লিকেশন তৈরি করেছি', 'বাগ ঠিক করে পেজ লোডিং গতি বাড়িয়েছি', 'Git ও কোড রিভিউ ব্যবহার করে ডিজাইনার ও সতীর্থদের সঙ্গে কাজ করেছি'],
  },
  {
    id: 'sales', labelEn: 'Sales / Marketing', labelBn: 'সেলস / মার্কেটিং',
    jobTitleEn: 'Sales Executive', jobTitleBn: 'সেলস এক্সিকিউটিভ',
    summaryEn: 'Energetic sales executive who builds trust with customers and consistently meets targets. Skilled in product presentation, follow-up and after-sales support, with a friendly and honest approach.',
    summaryBn: 'উদ্যমী সেলস এক্সিকিউটিভ, গ্রাহকদের সঙ্গে আস্থা তৈরি করি এবং নিয়মিত লক্ষ্য পূরণ করি। পণ্য উপস্থাপনা, ফলো-আপ ও বিক্রয়োত্তর সেবায় দক্ষ, বন্ধুত্বপূর্ণ ও সৎ আচরণের মাধ্যমে।',
    skills: ['Customer Service', 'Product Presentation', 'Negotiation', 'Follow-up', 'Microsoft Excel', 'Target Achievement'],
    bulletsEn: ['Achieved monthly sales targets through regular customer follow-up', 'Served walk-in customers and explained product features clearly', 'Kept daily sales records and reports for management'],
    bulletsBn: ['নিয়মিত গ্রাহক ফলো-আপের মাধ্যমে মাসিক বিক্রয় লক্ষ্য পূরণ করেছি', 'আসা গ্রাহকদের সেবা দিয়ে পণ্যের বৈশিষ্ট্য পরিষ্কারভাবে বুঝিয়েছি', 'ব্যবস্থাপনার জন্য দৈনিক বিক্রয়ের রেকর্ড ও রিপোর্ট রেখেছি'],
  },
  {
    id: 'office', labelEn: 'Office / Admin', labelBn: 'অফিস / অ্যাডমিন',
    jobTitleEn: 'Office Assistant', jobTitleBn: 'অফিস সহকারী',
    summaryEn: 'Organised office assistant skilled in documentation, data entry and daily administrative support. Careful with records, punctual and comfortable with computer-based office work in Bangla and English.',
    summaryBn: 'সংগঠিত অফিস সহকারী, ডকুমেন্টেশন, ডেটা এন্ট্রি ও দৈনন্দিন প্রশাসনিক সহায়তায় দক্ষ। রেকর্ডের ব্যাপারে যত্নশীল, সময়নিষ্ঠ এবং বাংলা ও ইংরেজিতে কম্পিউটারভিত্তিক অফিস কাজে স্বাচ্ছন্দ্য।',
    skills: ['MS Word & Excel', 'Data Entry', 'Documentation', 'Email Handling', 'File Management', 'Bangla & English Typing'],
    bulletsEn: ['Maintained office files, registers and digital records accurately', 'Prepared letters, reports and spreadsheets for management', 'Supported daily office operations and visitor handling'],
    bulletsBn: ['অফিসের ফাইল, রেজিস্টার ও ডিজিটাল রেকর্ড নির্ভুলভাবে রেখেছি', 'ব্যবস্থাপনার জন্য চিঠি, রিপোর্ট ও স্প্রেডশিট তৈরি করেছি', 'দৈনন্দিন অফিস কার্যক্রম ও আগতদের সহায়তা করেছি'],
  },
  {
    id: 'designer', labelEn: 'Designer', labelBn: 'ডিজাইনার',
    jobTitleEn: 'Graphic Designer', jobTitleBn: 'গ্রাফিক ডিজাইনার',
    summaryEn: 'Creative graphic designer who turns ideas into clean, eye-catching visuals for social media, print and branding. Skilled in layout, colour and typography, and always delivers on time.',
    summaryBn: 'সৃজনশীল গ্রাফিক ডিজাইনার, ধারণাকে সোশ্যাল মিডিয়া, প্রিন্ট ও ব্র্যান্ডিংয়ের জন্য পরিষ্কার ও আকর্ষণীয় ভিজ্যুয়ালে রূপ দিই। লেআউট, রঙ ও টাইপোগ্রাফিতে দক্ষ এবং সবসময় সময়মতো ডেলিভারি দিই।',
    skills: ['Adobe Photoshop', 'Adobe Illustrator', 'Canva', 'Social Media Design', 'Logo & Branding', 'Typography'],
    bulletsEn: ['Designed social media posts, banners and marketing materials', 'Created logos and brand materials for small businesses', 'Delivered design files on time in print and digital formats'],
    bulletsBn: ['সোশ্যাল মিডিয়া পোস্ট, ব্যানার ও মার্কেটিং উপকরণ ডিজাইন করেছি', 'ছোট ব্যবসার জন্য লোগো ও ব্র্যান্ড উপকরণ তৈরি করেছি', 'প্রিন্ট ও ডিজিটাল ফরম্যাটে সময়মতো ডিজাইন ফাইল দিয়েছি'],
  },
];

export const SKILL_SUGGESTIONS: { categoryEn: string; categoryBn: string; skills: string[] }[] = [
  { categoryEn: 'Computer', categoryBn: 'কম্পিউটার', skills: ['Microsoft Word', 'Microsoft Excel', 'Microsoft PowerPoint', 'Email & Internet', 'Bangla Typing', 'English Typing'] },
  { categoryEn: 'Communication', categoryBn: 'যোগাযোগ', skills: ['Communication', 'Teamwork', 'Customer Service', 'Public Speaking', 'Problem Solving', 'Time Management'] },
  { categoryEn: 'Technical', categoryBn: 'টেকনিক্যাল', skills: ['JavaScript', 'React', 'HTML & CSS', 'Git & GitHub', 'Photoshop', 'Data Entry'] },
];

/**
 * Apply a sample summary. Returns null when it would overwrite existing
 * different text and the user has not confirmed — caller must ask first.
 */
export function applySummarySample(
  data: CVData, sample: ProfessionSample, lang: Language, confirmed: boolean,
): CVData | null {
  const text = lang === 'bn' ? sample.summaryBn : sample.summaryEn;
  if (filled(data.summary) && data.summary.trim() !== text.trim() && !confirmed) return null;
  return { ...data, summary: text };
}

/**
 * Start-from-sample: fills summary + skills + job title (only if empty).
 * Returns null if it would overwrite filled summary/skills without confirm.
 * Personal details are never touched — sample is clearly editable example.
 */
export function applyProfessionSample(
  data: CVData, sample: ProfessionSample, lang: Language, confirmed: boolean,
): CVData | null {
  const hasSkills = data.skillCategories.some((c) => c.skills.some((s) => filled(s)));
  if ((filled(data.summary) || hasSkills) && !confirmed) return null;
  return {
    ...data,
    summary: lang === 'bn' ? sample.summaryBn : sample.summaryEn,
    profile: {
      ...data.profile,
      jobTitle: filled(data.profile.jobTitle)
        ? data.profile.jobTitle
        : (lang === 'bn' ? sample.jobTitleBn : sample.jobTitleEn),
    },
    skillCategories: [{
      id: `skill-sample-${sample.id}`,
      categoryName: lang === 'bn' ? 'প্রধান দক্ষতা' : 'Key Skills',
      skills: [...sample.skills],
    }],
  };
}

/** Tap-to-add skill chip. No duplicates (case-insensitive). */
export function addSkillChip(data: CVData, skill: string, categoryName: string): CVData {
  const exists = data.skillCategories.some((c) =>
    c.skills.some((s) => s.trim().toLowerCase() === skill.trim().toLowerCase()));
  if (exists) return data;
  const idx = data.skillCategories.findIndex((c) => c.categoryName === categoryName);
  if (idx >= 0) {
    return {
      ...data,
      skillCategories: data.skillCategories.map((c, i) =>
        i === idx ? { ...c, skills: [...c.skills.filter((s) => filled(s)), skill] } : c),
    };
  }
  return {
    ...data,
    skillCategories: [
      ...data.skillCategories.filter((c) => c.skills.some((s) => filled(s))),
      { id: `skill-${Date.now()}`, categoryName, skills: [skill] },
    ],
  };
}

/** Tap-to-add experience bullet; creates a first entry if none exists. */
export function addBulletSuggestion(data: CVData, bullet: string): CVData {
  if (data.experiences.length === 0) {
    return {
      ...data,
      experiences: [{
        id: `exp-${Date.now()}`, title: '', company: '', location: '',
        startDate: '', endDate: 'Present', current: true, bullets: [bullet],
      }],
    };
  }
  const [first, ...rest] = data.experiences;
  if (first.bullets.some((b) => b.trim() === bullet.trim())) return data;
  return {
    ...data,
    experiences: [
      { ...first, bullets: [...first.bullets.filter((b) => filled(b)), bullet] },
      ...rest,
    ],
  };
}
