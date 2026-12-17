import React, { useMemo, useState } from 'react';
import { Gauge, CheckCircle2, AlertTriangle, XCircle, ChevronDown } from 'lucide-react';
import { CVData, Language } from '../../types';
import { matchKeywords, countFilledSkills } from '../../lib/wizard';

interface Props { data: CVData; lang: Language; }

interface Check { id: string; label: string; tip: string; status: 'pass' | 'warn' | 'fail'; points: number; max: number; }

const L = {
  en: {
    title: 'ATS Readiness Checker', subtitle: 'Free, private, runs in your browser — no data leaves this device.',
    keywords: 'Job keywords (optional)', kwPlaceholder: 'Paste keywords from the job post, separated by commas — e.g. React, TypeScript, teamwork',
    kwMatch: 'Keyword match', missing: 'Missing keywords',
    scoreNote: 'A guide, not a guarantee — no tool can promise an ATS pass. Tailor keywords to each job post. Bangladesh note: govt/bank/NGO CVs usually include photo + personal details; MNC/IT online applications often prefer no photo/personal details — use the Bangladesh templates for local jobs, Simple ATS for online portals.',
    contact: 'Contact info complete', contactTip: 'Add name, job title, email and phone at the top.',
    summary: 'Professional summary', summaryTip: 'Write a 2–4 line summary with your target role and top skills.',
    experience: 'Experience section', expTip: 'Add at least one experience entry with bullet points.',
    quantified: 'Quantified achievements', quantTip: 'Add numbers to bullets — e.g. "increased sales by 25%", "served 500+ customers".',
    skills: 'Skills section', skillsTip: 'List 6+ skills using the exact words from the job post.',
    education: 'Education section', eduTip: 'Add SSC/HSC with board, group and GPA/5.00, and degree CGPA/4.00 — exactly as on certificates.',
    sections: 'Standard sections', secTip: 'Keep standard headings (Experience, Education, Skills) so parsers can read them.',
    links: 'Profile links', linksTip: 'Add LinkedIn / GitHub / portfolio link if you have one.',
  },
  bn: {
    title: 'ATS প্রস্তুতি চেকার', subtitle: 'ফ্রি ও প্রাইভেট — ব্রাউজারেই চলে, কোনো তথ্য বাইরে যায় না।',
    keywords: 'চাকরির কিওয়ার্ড (ঐচ্ছিক)', kwPlaceholder: 'চাকরির বিজ্ঞপ্তির কিওয়ার্ড কমা দিয়ে লিখুন — যেমন React, TypeScript, teamwork',
    kwMatch: 'কিওয়ার্ড মিল', missing: 'যে কিওয়ার্ড নেই',
    scoreNote: 'এটি একটি গাইড, গ্যারান্টি নয় — কোনো টুলই ATS পাসের প্রতিশ্রুতি দিতে পারে না। বাংলাদেশের নোট: সরকারি/ব্যাংক/NGO CV-তে সাধারণত ছবি ও ব্যক্তিগত তথ্য থাকে; MNC/IT অনলাইন আবেদনে ছবি/ব্যক্তিগত তথ্য না থাকাই ভালো — দেশের চাকরিতে Bangladesh টেমপ্লেট, অনলাইন পোর্টালে Simple ATS ব্যবহার করুন।',
    contact: 'যোগাযোগের তথ্য সম্পূর্ণ', contactTip: 'উপরে নাম, পদের নাম, ইমেইল ও ফোন নম্বর দিন।',
    summary: 'পেশাদার সারসংক্ষেপ', summaryTip: 'লক্ষ্য পদ ও প্রধান দক্ষতা দিয়ে ২–৪ লাইনের সারসংক্ষেপ লিখুন।',
    experience: 'অভিজ্ঞতা অংশ', expTip: 'বুলেট পয়েন্টসহ অন্তত একটি অভিজ্ঞতা যোগ করুন।',
    quantified: 'সংখ্যায় সাফল্য', quantTip: 'বুলেটে সংখ্যা দিন — যেমন "বিক্রি ২৫% বাড়িয়েছি", "৫০০+ গ্রাহককে সেবা দিয়েছি"।',
    skills: 'দক্ষতা অংশ', skillsTip: 'চাকরির বিজ্ঞপ্তির হুবহু শব্দ ব্যবহার করে ৬+ দক্ষতা লিখুন।',
    education: 'শিক্ষা অংশ', eduTip: 'SSC/HSC-তে বোর্ড, বিভাগ ও GPA/5.00 এবং ডিগ্রিতে CGPA/4.00 দিন — সার্টিফিকেট অনুযায়ী।',
    sections: 'স্ট্যান্ডার্ড অংশ', secTip: 'স্ট্যান্ডার্ড শিরোনাম রাখুন (অভিজ্ঞতা, শিক্ষা, দক্ষতা) যাতে সিস্টেম পড়তে পারে।',
    links: 'প্রোফাইল লিংক', linksTip: 'থাকলে LinkedIn / GitHub / পোর্টফোলিও লিংক যোগ করুন।',
  },
};

export const ATSChecker: React.FC<Props> = ({ data, lang }) => {
  const t = L[lang];
  const [open, setOpen] = useState(false);
  const [keywords, setKeywords] = useState('');

  const { checks, score, kwResult } = useMemo(() => {
    const p = data.profile;
    // Only FILLED entries count: a blank experience/education row, a
    // whitespace-only skill or an untitled entry earns no points.
    const filledExps = data.experiences.filter((e) => e.title?.trim());
    const bullets = filledExps.flatMap((e) => e.bullets).filter((b) => b.trim());
    const quantified = bullets.filter((b) => /\d/.test(b)).length;
    const skillCount = countFilledSkills(data);
    const hasEducation = data.educations.some((e) => e.institution?.trim() && e.degree?.trim());
    const summaryWords = data.summary.trim() ? data.summary.trim().split(/\s+/).length : 0;
    const contactParts = [p.fullName, p.jobTitle, p.email, p.phone].filter((v) => v?.trim()).length;
    const sectionCount = [filledExps.length > 0, hasEducation, skillCount > 0, summaryWords > 0].filter(Boolean).length;

    const mk = (id: string, label: string, tip: string, ratio: number, max: number): Check => ({
      id, label, tip, max, points: Math.round(max * Math.min(1, Math.max(0, ratio))),
      status: ratio >= 0.99 ? 'pass' : ratio >= 0.5 ? 'warn' : 'fail',
    });

    const list: Check[] = [
      mk('contact', t.contact, t.contactTip, contactParts / 4, 20),
      mk('summary', t.summary, t.summaryTip, summaryWords >= 25 && summaryWords <= 90 ? 1 : summaryWords > 0 ? 0.5 : 0, 15),
      mk('exp', t.experience, t.expTip, filledExps.length > 0 && bullets.length >= 3 ? 1 : filledExps.length > 0 ? 0.5 : 0, 15),
      mk('quant', t.quantified, t.quantTip, bullets.length ? quantified / Math.max(1, Math.ceil(bullets.length / 2)) : 0, 15),
      mk('skills', t.skills, t.skillsTip, skillCount / 6, 15),
      mk('edu', t.education, t.eduTip, hasEducation ? 1 : 0, 10),
      mk('sections', t.sections, t.secTip, sectionCount / 4, 5),
      mk('links', t.links, t.linksTip, (p.linkedin?.trim() || p.github?.trim() || p.website?.trim()) ? 1 : 0, 5),
    ];

    const kw = matchKeywords([
      p.fullName, p.jobTitle, p.location, data.summary,
      ...data.experiences.flatMap((e) => [e.title, e.company, ...e.bullets]),
      ...data.educations.flatMap((e) => [e.institution, e.degree, e.field, e.group, e.board, ...e.bullets]),
      ...data.skillCategories.flatMap((c) => [c.categoryName, ...c.skills]),
      ...data.projects.flatMap((pr) => [pr.title, pr.role, pr.tools, pr.description, ...pr.bullets]),
      ...data.certifications.map((c) => c.name),
      ...data.awards.flatMap((a) => [a.title, a.issuer, a.description]),
      ...data.languages.map((l) => l.language),
      ...(data.customSections || []).flatMap((sec) => [sec.title, ...sec.items.flatMap((i) => [i.heading, i.subheading, ...i.bullets])]),
    ], keywords);
    return { checks: list, score: list.reduce((n, c) => n + c.points, 0), kwResult: kw };
  }, [data, keywords, t]);

  const color = score >= 80 ? 'text-green-500' : score >= 55 ? 'text-gray-500' : 'text-red-500';
  const bar = score >= 80 ? 'bg-green-500' : score >= 55 ? 'bg-gray-500' : 'bg-red-500';

  return (
 <section aria-label={t.title} className="no-print rg-card mx-3 mt-3 sm:mx-4 rounded-lg overflow-hidden">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
 className="w-full flex items-center gap-3 px-4 py-3.5 min-h-[52px] text-left hover:bg-[var(--rg-accent-soft)]/70 dark:hover:bg-[rgba(212,175,55,.12)] transition">
 <Gauge className={`w-5 h-5 ${color}`} aria-hidden="true" />
 <span className="flex-1 min-w-0">
 <span className="block text-sm font-bold text-slate-900 dark:text-white">{t.title}</span>
 <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">{t.subtitle}</span>
        </span>
 <span className={`text-lg font-extrabold tabular-nums ${color}`}>{score}/100</span>
 <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
 <div className="h-2 bg-slate-200/70 dark:bg-[var(--rg-surface-2)]" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} aria-label={t.title}>
 <div className={`h-full ${bar} transition-all duration-500`} style={{ width: `${score}%`}} />
      </div>
      {open && (
 <div className="px-4 py-3 space-y-3">
 <ul className="space-y-2">
            {checks.map((c) => (
 <li key={c.id} className="flex items-start gap-2 text-xs">
 {c.status === 'pass' ? <CheckCircle2 className="w-4 h-4 shrink-0 text-green-500" aria-hidden="true" />
 : c.status === 'warn' ? <AlertTriangle className="w-4 h-4 shrink-0 text-gray-500" aria-hidden="true" />
 : <XCircle className="w-4 h-4 shrink-0 text-red-500" aria-hidden="true" />}
 <span className="flex-1">
 <span className="font-semibold text-slate-800 dark:text-slate-100">{c.label}</span>
 <span className="text-slate-400"> · {c.points}/{c.max}</span>
 {c.status !== 'pass' && <span className="block text-slate-500 dark:text-slate-400 mt-0.5">{c.tip}</span>}
                </span>
              </li>
            ))}
          </ul>
          <div>
 <label htmlFor="ats-keywords" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.keywords}</label>
            <textarea id="ats-keywords" value={keywords} onChange={(e) => setKeywords(e.target.value)} rows={2}
              placeholder={t.kwPlaceholder}
 className="w-full px-3 py-2 text-xs bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white" />
            {kwResult && (
 <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300" aria-live="polite">
                <strong>{t.kwMatch}: {kwResult.pct}%</strong>
 {kwResult.missing.length > 0 && <span className="block mt-0.5 text-gray-600 dark:text-gray-400">{t.missing}: {kwResult.missing.join(', ')}</span>}
              </p>
            )}
          </div>
 <p className="text-[11px] text-slate-400">{t.scoreNote}</p>
        </div>
      )}
    </section>
  );
};
