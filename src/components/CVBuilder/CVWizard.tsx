import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Download, Eye, FileText,
  Image as ImageIcon, LayoutList, Palette, Printer, Sparkles, Wand2,
} from 'lucide-react';
import { CVData, CVFontFamily, Language } from '../../types';
import { CVEditor } from './CVEditor';
import { ATSChecker } from './ATSChecker';
import { CV_TEMPLATES, applyTemplate } from '../../data/templates';
import {
  WIZARD_STEPS, STEP_SECTIONS, OPTIONAL_STEPS, PROFESSION_SAMPLES, SKILL_SUGGESTIONS,
  WizardStepId, stepComplete, wizardProgress, clampStep, isMostlyEmptyCV,
  applySummarySample, applyProfessionSample, addSkillChip, addBulletSuggestion, changeCvLanguage,
} from '../../lib/wizard';
import { downloadElementAsPDF, downloadElementAsPNG } from '../../utils/exportUtils';
import { DocumentLanguageToggle } from '../DocumentLanguageToggle';
import { triggerPrint } from '../../utils/helpers';

interface Props {
  data: CVData;
  onChange: (updated: CVData) => void;
  onOpenCrop: (imageSrc: string) => void;
  onOpenSuggestions: () => void;
  onOpenTemplates: () => void;
  onShowPreview: () => void;
  showToast: (msg: string) => void;
  lang: Language;
  /** Extra controls shown only in advanced (all-sections) mode, e.g. section reorder. */
  advancedExtra?: React.ReactNode;
}

const STORE_KEY = 'resumegenie_cv_wizard_v1';

const STEP_META: Record<WizardStepId, { en: string; bn: string; guideEn: string; guideBn: string }> = {
  profile: { en: 'Profile', bn: 'প্রোফাইল', guideEn: 'Your name, job title, mobile (+880…) and contact. Below, optional Bangladesh personal details (father/mother name, district) for govt/bank/NGO jobs.', guideBn: 'আপনার নাম, পদের নাম, মোবাইল (+880…) ও যোগাযোগ। নিচে সরকারি/ব্যাংক/NGO চাকরির জন্য ঐচ্ছিক ব্যক্তিগত তথ্য (পিতা-মাতার নাম, জেলা) আছে।' },
  summary: { en: 'Summary', bn: 'সারসংক্ষেপ', guideEn: '2–4 lines about you. Tap a ready sample below, then edit it in your own words.', guideBn: 'আপনার সম্পর্কে ২–৪ লাইন। নিচের তৈরি নমুনায় ট্যাপ করে নিজের ভাষায় বদলে নিন।' },
  experience: { en: 'Experience', bn: 'অভিজ্ঞতা', guideEn: 'Jobs or work you have done. No job yet? Use the fresher button — projects and volunteer work count too.', guideBn: 'আপনার করা কাজ বা চাকরি। এখনো চাকরি না থাকলে ফ্রেশার বাটন ব্যবহার করুন — প্রজেক্ট ও স্বেচ্ছাসেবী কাজও চলবে।' },
  education: { en: 'Education', bn: 'শিক্ষা', guideEn: 'Tap SSC/HSC/Honours to add. Write board, group and result exactly as on your certificate (GPA /5.00, CGPA /4.00), newest first.', guideBn: 'SSC/HSC/অনার্স ট্যাপ করে যোগ করুন। সার্টিফিকেট অনুযায়ী বোর্ড, বিভাগ ও ফলাফল লিখুন (GPA /5.00, CGPA /4.00), নতুনটা আগে।' },
  skills: { en: 'Skills', bn: 'দক্ষতা', guideEn: 'Tap skills to add them. Aim for 6 or more, using words from the job post.', guideBn: 'ট্যাপ করে দক্ষতা যোগ করুন। ৬টি বা তার বেশি রাখুন, চাকরির বিজ্ঞপ্তির শব্দ ব্যবহার করে।' },
  more: { en: 'More', bn: 'আরও', guideEn: 'Optional: projects, certificates, languages and 2 references (teacher/manager, with permission). Skip if you have none.', guideBn: 'ঐচ্ছিক: প্রজেক্ট, সার্টিফিকেট, ভাষা ও ২ জন রেফারেন্স (শিক্ষক/ম্যানেজার, অনুমতি নিয়ে)। না থাকলে বাদ দিন।' },
  design: { en: 'Design & ATS', bn: 'ডিজাইন ও ATS', guideEn: 'Pick a clean recommended template, set colours and font, and check your ATS score.', guideBn: 'পরিষ্কার প্রস্তাবিত টেমপ্লেট বেছে নিন, রঙ ও ফন্ট ঠিক করুন, ATS স্কোর দেখুন।' },
  download: { en: 'Download', bn: 'ডাউনলোড', guideEn: 'Final check, then download your CV as PDF. Free, no watermark.', guideBn: 'শেষবার দেখে PDF ডাউনলোড করুন। ফ্রি, কোনো ওয়াটারমার্ক নেই।' },
};

const L = {
  en: {
    guided: 'Guided', advanced: 'All sections', step: 'Step', of: 'of', done: 'done',
    back: 'Back', next: 'Next', skip: 'Skip this step', preview: 'Preview',
    startSample: 'Start with a sample', startSampleSub: 'Pick your profession — summary and skills will be filled as an example. Replace them with your own information.',
    startBlank: 'or start blank below', confirmOverwrite: 'This will replace your current summary/skills with the sample. Continue?',
    sampleApplied: 'Sample added ✓ Now edit it with your own information',
    tapSummary: 'Ready summaries — tap one, then edit:', tapBullets: 'Example bullet lines — tap to add:',
    fresher: "I'm a fresher — no job experience yet", fresherDone: 'No problem — education and skills will carry your CV. Tap Next.',
    fresherConfirmClear: 'You have experience entries. Remove them all and continue as a fresher?', fresherCleared: 'Experience removed — education and skills will carry your CV. Tap Next.',
    tapSkills: 'Tap to add skills:', recommended: 'Recommended for you (clean & ATS-safe)',
    seeAll: 'See all templates', colour: 'Main colour', font: 'Font', fontSize: 'Text size',
    compact: 'Compact', normal: 'Normal', spacious: 'Spacious',
    downloadPdf: 'Download PDF', downloadPng: 'Download PNG', print: 'Print',
    checkPreview: 'Check the preview first, then download. On mobile the preview opens so you can see the final CV.',
    pdfOk: 'PDF downloaded ✓', pdfFail: 'PDF failed — please try again',
    pngOk: 'PNG downloaded ✓', pngFail: 'PNG failed — please try again',
    finish: 'Your CV is ready 🎉', almost: 'Almost there — a few steps are still incomplete:',
    goStep: 'Go to step',
  },
  bn: {
    guided: 'গাইডেড', advanced: 'সব সেকশন', step: 'ধাপ', of: '/', done: 'সম্পন্ন',
    back: 'পেছনে', next: 'পরের ধাপ', skip: 'এই ধাপ বাদ দিন', preview: 'প্রিভিউ',
    startSample: 'নমুনা দিয়ে শুরু করুন', startSampleSub: 'আপনার পেশা বেছে নিন — সারসংক্ষেপ ও দক্ষতা নমুনা হিসেবে বসবে। পরে নিজের তথ্য দিয়ে বদলে নিন।',
    startBlank: 'অথবা নিচে খালি থেকে শুরু করুন', confirmOverwrite: 'এতে আপনার বর্তমান সারসংক্ষেপ/দক্ষতা নমুনা দিয়ে বদলে যাবে। চালিয়ে যাবেন?',
    sampleApplied: 'নমুনা যোগ হয়েছে ✓ এখন নিজের তথ্য দিয়ে বদলে নিন',
    tapSummary: 'তৈরি সারসংক্ষেপ — একটায় ট্যাপ করে বদলে নিন:', tapBullets: 'নমুনা বুলেট লাইন — ট্যাপ করে যোগ করুন:',
    fresher: 'আমি ফ্রেশার — এখনো চাকরির অভিজ্ঞতা নেই', fresherDone: 'সমস্যা নেই — শিক্ষা ও দক্ষতাই আপনার CV বহন করবে। পরের ধাপে যান।',
    fresherConfirmClear: 'আপনার অভিজ্ঞতার এন্ট্রি আছে। সব মুছে ফ্রেশার হিসেবে চালিয়ে যাবেন?', fresherCleared: 'অভিজ্ঞতা মুছে গেছে — শিক্ষা ও দক্ষতাই আপনার CV বহন করবে। পরের ধাপে যান।',
    tapSkills: 'ট্যাপ করে দক্ষতা যোগ করুন:', recommended: 'আপনার জন্য প্রস্তাবিত (পরিষ্কার ও ATS-নিরাপদ)',
    seeAll: 'সব টেমপ্লেট দেখুন', colour: 'প্রধান রঙ', font: 'ফন্ট', fontSize: 'লেখার আকার',
    compact: 'ঘন', normal: 'স্বাভাবিক', spacious: 'ফাঁকা',
    downloadPdf: 'PDF ডাউনলোড', downloadPng: 'PNG ডাউনলোড', print: 'প্রিন্ট',
    checkPreview: 'আগে প্রিভিউ দেখে তারপর ডাউনলোড করুন। মোবাইলে চূড়ান্ত CV দেখতে প্রিভিউ খুলবে।',
    pdfOk: 'PDF ডাউনলোড হয়েছে ✓', pdfFail: 'PDF তৈরি হয়নি — আবার চেষ্টা করুন',
    pngOk: 'PNG ডাউনলোড হয়েছে ✓', pngFail: 'PNG তৈরি হয়নি — আবার চেষ্টা করুন',
    finish: 'আপনার CV তৈরি 🎉', almost: 'প্রায় শেষ — কয়েকটি ধাপ এখনো বাকি:',
    goStep: 'ধাপে যান',
  },
};

const FONTS: { id: CVFontFamily; en: string; bn: string }[] = [
  { id: 'sans', en: 'Modern Sans', bn: 'আধুনিক স্যান্স' },
  { id: 'serif', en: 'Classic Serif', bn: 'ক্লাসিক সেরিফ' },
  { id: 'mono', en: 'Mono / Tech', bn: 'মনো / টেক' },
  { id: 'display', en: 'Display', bn: 'ডিসপ্লে' },
  { id: 'bengali', en: 'Bangla', bn: 'বাংলা' },
];
const COLOURS = ['#0f172a', '#1e3a8a', '#047857', '#7c3aed', '#ea580c', '#be123c', '#0369a1', '#111827'];

export const CVWizard: React.FC<Props> = ({
  data, onChange, onOpenCrop, onOpenSuggestions, onOpenTemplates, onShowPreview, showToast, lang, advancedExtra,
}) => {
  const t = L[lang];
  // CV output language is separate from website UI language: samples,
  // bullets and skill categories inserted into the CV follow THIS.
  const cvLang: Language = data.outputLanguage === 'bn' ? 'bn' : 'en';
  const handleCvLanguage = (next: Language) => onChange(changeCvLanguage(data, next, lang));
  const [mode, setMode] = useState<'guided' | 'advanced'>(() => {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}').mode === 'advanced' ? 'advanced' : 'guided'; }
    catch { return 'guided'; }
  });
  const [stepIdx, setStepIdx] = useState<number>(() => {
    try { return clampStep(JSON.parse(localStorage.getItem(STORE_KEY) || '{}').step ?? 0); }
    catch { return 0; }
  });
  const [fresher, setFresher] = useState(false);
  const [fresherMsg, setFresherMsg] = useState('');
  const [downloading, setDownloading] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ mode, step: stepIdx })); } catch { /* private mode */ }
  }, [mode, stepIdx]);

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    headingRef.current?.focus({ preventScroll: true });
  }, [stepIdx, mode]);

  const step = WIZARD_STEPS[stepIdx];
  const meta = STEP_META[step];
  const progress = useMemo(() => wizardProgress(data), [data]);
  const recommended = useMemo(
    () => CV_TEMPLATES.filter((tpl) => tpl.recommended), []);

  const go = (i: number) => setStepIdx(clampStep(i));

  const applySample = (sampleId: string) => {
    const sample = PROFESSION_SAMPLES.find((s) => s.id === sampleId);
    if (!sample) return;
    let next = applyProfessionSample(data, sample, cvLang, false);
    if (!next) {
      if (!window.confirm(t.confirmOverwrite)) return;
      next = applyProfessionSample(data, sample, cvLang, true);
    }
    if (next) { onChange(next); showToast(t.sampleApplied); }
  };

  const applySummary = (sampleId: string) => {
    const sample = PROFESSION_SAMPLES.find((s) => s.id === sampleId);
    if (!sample) return;
    let next = applySummarySample(data, sample, cvLang, false);
    if (!next) {
      if (!window.confirm(t.confirmOverwrite)) return;
      next = applySummarySample(data, sample, cvLang, true);
    }
    if (next) onChange(next);
  };

  const download = async (kind: 'pdf' | 'png') => {
    if (downloading) return;
    setDownloading(true);
    try {
      // On mobile the preview column is hidden until shown — show it
      // first, wait for it to render, THEN export (never just open it).
      if (window.innerWidth < 1024) {
        onShowPreview();
        await new Promise((r) => setTimeout(r, 400));
      }
      const node = document.getElementById('cv-document-node');
      if (!node) { onShowPreview(); return; }
      const name = `${data.profile.fullName?.trim() || 'Resume'}_CV`;
      const ok = kind === 'pdf'
        ? await downloadElementAsPDF(node, name, { orientation: 'portrait', format: 'a4', pixelRatio: 2.5 })
        : await downloadElementAsPNG(node, name, 2.5);
      showToast(ok ? (kind === 'pdf' ? t.pdfOk : t.pngOk) : (kind === 'pdf' ? t.pdfFail : t.pngFail));
    } finally {
      setDownloading(false);
    }
  };

  const handleFresher = () => {
    const hasExperience = data.experiences.some((e) =>
      e.title?.trim() || e.company?.trim() || e.bullets.some((b) => b.trim()));
    if (hasExperience) {
      if (!window.confirm(t.fresherConfirmClear)) return;
      onChange({ ...data, experiences: [] });
      setFresher(true);
      setFresherMsg(t.fresherCleared);
      showToast(t.fresherCleared);
      return; // stay on this step so the message is actually seen
    }
    setFresher(true);
    setFresherMsg(t.fresherDone);
    showToast(t.fresherDone);
  };

  const modeToggle = (
 <div className="no-print flex items-center justify-between gap-2 px-4 pt-4">
 <div className="rg-segmented flex text-xs font-bold" role="tablist" aria-label={t.guided}>
        <button type="button" role="tab" aria-selected={mode === 'guided'} onClick={() => setMode('guided')}
 className={`rg-tab flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] ${mode === 'guided' ? 'rg-tab-active' : 'text-slate-600 dark:text-slate-300'}`}>
 <Wand2 className="w-3.5 h-3.5" />{t.guided}
        </button>
        <button type="button" role="tab" aria-selected={mode === 'advanced'} onClick={() => setMode('advanced')}
 className={`rg-tab flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] ${mode === 'advanced' ? 'rg-tab-active' : 'text-slate-600 dark:text-slate-300'}`}>
 <LayoutList className="w-3.5 h-3.5" />{t.advanced}
        </button>
      </div>
      <button type="button" onClick={onShowPreview}
 className="lg:hidden rg-icon-btn px-3 py-2 min-h-[40px] text-xs font-bold inline-flex items-center gap-1.5">
 <Eye className="w-4 h-4" />{t.preview}
      </button>
    </div>
  );

  if (mode === 'advanced') {
    return (
      <div className="no-print">
        {modeToggle}
        {advancedExtra}
        <ATSChecker data={data} lang={lang} />
        <CVEditor data={data} onChange={onChange} onOpenCrop={onOpenCrop}
          onOpenSuggestions={onOpenSuggestions} onOpenTemplates={onOpenTemplates} lang={lang} />
      </div>
    );
  }

  const chipBtn = 'px-3 py-2 min-h-[40px] rounded-full text-xs font-semibold bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] border border-[var(--rg-border)] dark:border-[var(--rg-border)] hover:bg-[var(--rg-accent-soft)] dark:hover:bg-[var(--rg-surface-2)]  transition text-left';

  return (
 <div className="no-print pb-24 lg:pb-6">
      {modeToggle}

      {/* Progress + step chips */}
 <div className="px-4 pt-3">
 <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
          <span>{t.step} {stepIdx + 1} {t.of} {WIZARD_STEPS.length} · {lang === 'bn' ? meta.bn : meta.en}</span>
          <span>{progress.pct}% {t.done}</span>
        </div>
 <div className="mt-1.5 h-2 rounded-full bg-slate-200/80 dark:bg-[var(--rg-surface-2)] overflow-hidden"
          role="progressbar" aria-valuenow={progress.pct} aria-valuemin={0} aria-valuemax={100}
          aria-label={`${t.step} ${stepIdx + 1} ${t.of} ${WIZARD_STEPS.length}`}>
 <div className="h-full bg-[var(--rg-accent)] transition-all duration-500"
            style={{ width: `${Math.max(4, progress.pct)}%` }} />
        </div>
 <ol className="mt-3 flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1" aria-label={t.step}>
          {WIZARD_STEPS.map((s, i) => {
            const done = stepComplete(s, data);
            const active = i === stepIdx;
            return (
 <li key={s} className="shrink-0">
                <button type="button" onClick={() => go(i)} aria-current={active ? 'step' : undefined}
                  aria-label={`${t.goStep} ${i + 1}: ${lang === 'bn' ? STEP_META[s].bn : STEP_META[s].en}`}
 className={`flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md text-xs font-bold transition ${
                    active
                      ? 'bg-[var(--rg-accent)] text-white shadow'
                      : 'bg-white/70 dark:bg-[var(--rg-surface)]/70 text-slate-600 dark:text-slate-300 border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]'
                  }`}>
                  {done && !active
 ? <Check className="w-3.5 h-3.5 text-green-500" aria-hidden="true" />
 : <span className="tabular-nums">{i + 1}</span>}
                  {lang === 'bn' ? STEP_META[s].bn : STEP_META[s].en}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Step heading + guidance */}
 <div className="px-4 pt-2">
 <h2 ref={headingRef} tabIndex={-1} className="text-lg font-extrabold text-slate-900 dark:text-white outline-none">
          {stepIdx + 1}. {lang === 'bn' ? meta.bn : meta.en}
 {stepComplete(step, data) && <CheckCircle2 className="inline w-5 h-5 ml-2 text-green-500" aria-hidden="true" />}
        </h2>
 <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {lang === 'bn' ? meta.guideBn : meta.guideEn}
        </p>
      </div>

      {/* Start-with-sample (profile step, mostly-empty CV) */}
      {step === 'profile' && isMostlyEmptyCV(data) && (
 <section aria-label={t.startSample} className="mx-4 mt-4 rg-card rounded-lg p-4">
 <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
 <Sparkles className="w-4 h-4 text-[var(--rg-accent)]" aria-hidden="true" />{t.startSample}
          </h3>
 <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t.startSampleSub}</p>
 <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PROFESSION_SAMPLES.map((s) => (
              <button key={s.id} type="button" onClick={() => applySample(s.id)}
 className="px-3 py-3 min-h-[48px] rounded-lg text-xs font-bold bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] border border-[var(--rg-border)] dark:border-[var(--rg-border)] hover:bg-[var(--rg-accent-soft)] dark:hover:bg-[var(--rg-surface-2)] transition">
                {lang === 'bn' ? s.labelBn : s.labelEn}
              </button>
            ))}
          </div>
 <p className="mt-3 text-[11px] font-semibold text-slate-400">{t.startBlank} ↓</p>
        </section>
      )}

      {/* Summary samples */}
      {step === 'summary' && (
 <section aria-label={t.tapSummary} className="mx-4 mt-4 rg-card rounded-lg p-4">
 <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">{t.tapSummary}</h3>
 <div className="mt-2.5 flex flex-wrap gap-2">
            {PROFESSION_SAMPLES.map((s) => (
 <button key={s.id} type="button" onClick={() => applySummary(s.id)} className={chipBtn}>
                {lang === 'bn' ? s.labelBn : s.labelEn}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Experience helpers */}
      {step === 'experience' && (
 <section className="mx-4 mt-4 rg-card rounded-lg p-4 space-y-3">
          <button type="button" onClick={handleFresher}
 className="w-full px-4 py-3 min-h-[48px] rounded-lg text-sm font-bold bg-green-50 dark:bg-green-950/50 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800 transition">
            🎓 {t.fresher}
          </button>
 {fresher && fresherMsg && <p role="status" className="text-xs font-semibold text-green-700 dark:text-green-300">{fresherMsg}</p>}
          <div>
 <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">{t.tapBullets}</h3>
 <div className="mt-2 flex flex-col gap-2">
              {PROFESSION_SAMPLES.flatMap((s) => (cvLang === 'bn' ? s.bulletsBn : s.bulletsEn).slice(0, 1)).map((b) => (
 <button key={b} type="button" onClick={() => onChange(addBulletSuggestion(data, b))} className={`${chipBtn} rounded-lg`}>
                  + {b}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Skill chips */}
      {step === 'skills' && (
 <section aria-label={t.tapSkills} className="mx-4 mt-4 rg-card rounded-lg p-4 space-y-3">
 <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">{t.tapSkills}</h3>
          {SKILL_SUGGESTIONS.map((group) => (
            <div key={group.categoryEn}>
 <p className="text-[11px] font-bold text-slate-400">{lang === 'bn' ? group.categoryBn : group.categoryEn}</p>
 <div className="mt-1.5 flex flex-wrap gap-2">
                {group.skills.map((skill) => {
                  const added = data.skillCategories.some((c) =>
                    c.skills.some((s) => s.trim().toLowerCase() === skill.toLowerCase()));
                  return (
                    <button key={skill} type="button" disabled={added}
                      onClick={() => onChange(addSkillChip(data, skill, cvLang === 'bn' ? group.categoryBn : group.categoryEn))}
 className={`${chipBtn} ${added ? 'opacity-50' : ''}`} aria-pressed={added}>
                      {added ? '✓ ' : '+ '}{skill}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Design step */}
      {step === 'design' && (
 <div className="space-y-4 pt-4">
 <section className="mx-4 rg-card rounded-lg p-4">
            <DocumentLanguageToggle uiLang={lang} value={cvLang} onChange={handleCvLanguage}
              labelEn="CV Language / সিভির ভাষা" labelBn="সিভির ভাষা / CV Language" />
          </section>
 <section aria-label={t.recommended} className="mx-4 rg-card rounded-lg p-4">
 <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
 <Palette className="w-4 h-4 text-[var(--rg-accent)]" aria-hidden="true" />{t.recommended}
            </h3>
 <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {recommended.map((tpl) => (
                <button key={tpl.id} type="button"
                  onClick={() => onChange(applyTemplate(data, tpl))}
                  aria-pressed={data.selectedTemplateId === tpl.id}
 className={`p-3 min-h-[64px] rounded-lg text-left border transition ${
                    data.selectedTemplateId === tpl.id
                      ? 'border-[var(--rg-accent)] ring-2 ring-[var(--rg-accent)]/40 bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)]'
                      : 'border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] bg-white/70 dark:bg-[var(--rg-surface)]/70'}`}>
 <span className="block h-2.5 rounded-full mb-2" style={{ background: `linear-gradient(90deg, ${tpl.primaryColor}, ${tpl.secondaryColor})`}} />
 <span className="block text-xs font-bold text-slate-900 dark:text-white leading-tight">{lang === 'bn' ? (tpl.nameBn ?? tpl.name) : tpl.name}</span>
 <span className="block text-[10px] font-semibold text-slate-400 mt-0.5">ATS {tpl.atsScore}/100</span>
 <span className="block text-[10px] leading-snug text-slate-500 dark:text-slate-400 mt-1">{lang === 'bn' ? tpl.bestForBn : tpl.bestForEn}</span>
                </button>
              ))}
            </div>
            <button type="button" onClick={onOpenTemplates}
 className="mt-3 w-full px-4 py-3 min-h-[48px] rounded-lg text-sm font-bold rg-btn-primary text-white transition">
              {t.seeAll} ({CV_TEMPLATES.length})
            </button>
 <div className="mt-4 space-y-3">
              <div>
 <p className="text-[11px] font-bold text-slate-400">{t.colour}</p>
 <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {COLOURS.map((c) => (
                    <button key={c} type="button" onClick={() => onChange({ ...data, primaryColor: c })}
                      aria-label={`${t.colour} ${c}`} aria-pressed={data.primaryColor === c}
 className={`w-10 h-10 rounded-full border-2 transition ${data.primaryColor === c ? 'border-[var(--rg-accent)] scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c }} />
                  ))}
                  <input type="color" aria-label={t.colour}
                    value={/^#[0-9a-fA-F]{6}$/.test(data.primaryColor) ? data.primaryColor : '#0f172a'}
                    onChange={(e) => onChange({ ...data, primaryColor: e.target.value })}
 className="w-10 h-10 rounded-full cursor-pointer bg-transparent" />
                </div>
              </div>
 <div className="grid grid-cols-2 gap-3">
 <label className="text-[11px] font-bold text-slate-400">{t.font}
                  <select value={data.fontFamily}
                    onChange={(e) => onChange({ ...data, fontFamily: e.target.value as CVFontFamily })}
 className="mt-1.5 w-full px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] text-slate-900 dark:text-white">
                    {FONTS.map((f) => (
                      <option key={f.id} value={f.id} disabled={cvLang === 'bn' && f.id !== 'bengali'}>
                        {lang === 'bn' ? f.bn : f.en}
                      </option>
                    ))}
                  </select>
                  {cvLang === 'bn' && (
                    <span className="mt-1 block text-[11px] font-medium normal-case text-slate-500 dark:text-slate-400">
                      {lang === 'bn' ? 'বাংলা CV-তে বাংলা ফন্টই ব্যবহার হয়।' : 'Bangla CVs always use the Bangla font.'}
                    </span>
                  )}
                </label>
 <label className="text-[11px] font-bold text-slate-400">{t.fontSize}
                  <select value={data.fontSize}
                    onChange={(e) => onChange({ ...data, fontSize: e.target.value as CVData['fontSize'] })}
 className="mt-1.5 w-full px-3 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] text-slate-900 dark:text-white">
                    <option value="compact">{t.compact}</option>
                    <option value="normal">{t.normal}</option>
                    <option value="spacious">{t.spacious}</option>
                  </select>
                </label>
              </div>
            </div>
          </section>
          <ATSChecker data={data} lang={lang} />
        </div>
      )}

      {/* Download step */}
      {step === 'download' && (
 <section className="mx-4 mt-4 rg-card rounded-lg p-5 text-center">
 <FileText className="w-10 h-10 mx-auto text-[var(--rg-accent)]" aria-hidden="true" />
 <h3 className="mt-2 text-base font-extrabold text-slate-900 dark:text-white">
            {progress.pct >= 80 ? t.finish : t.almost}
          </h3>
          {progress.pct < 80 && (
 <div className="mt-3 flex flex-wrap justify-center gap-2">
              {WIZARD_STEPS.filter((s) => s !== 'download' && !stepComplete(s, data)).map((s) => (
 <button key={s} type="button" onClick={() => go(WIZARD_STEPS.indexOf(s))} className={chipBtn}>
                  {WIZARD_STEPS.indexOf(s) + 1}. {lang === 'bn' ? STEP_META[s].bn : STEP_META[s].en}
                </button>
              ))}
            </div>
          )}
 <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t.checkPreview}</p>
 <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button type="button" disabled={downloading} onClick={() => download('pdf')}
 className="flex items-center justify-center gap-2 px-4 py-3.5 min-h-[52px] rounded-lg text-sm font-extrabold rg-btn-primary text-white transition">
 <Download className="w-4 h-4" />{t.downloadPdf}
            </button>
            <button type="button" disabled={downloading} onClick={() => download('png')}
 className="flex items-center justify-center gap-2 px-4 py-3.5 min-h-[52px] rounded-lg text-sm font-bold bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] text-slate-800 dark:text-slate-100 transition">
 <ImageIcon className="w-4 h-4" />{t.downloadPng}
            </button>
            <button type="button" onClick={() => triggerPrint(`${data.profile.fullName?.trim() || 'Resume'}_CV`, 'portrait')}
 className="flex items-center justify-center gap-2 px-4 py-3.5 min-h-[52px] rounded-lg text-sm font-bold bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] text-slate-800 dark:text-slate-100 transition">
 <Printer className="w-4 h-4" />{t.print}
            </button>
          </div>
          <button type="button" onClick={onShowPreview}
 className="lg:hidden mt-3 w-full px-4 py-3 min-h-[48px] rounded-lg text-sm font-bold bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] border border-[var(--rg-border)] dark:border-[var(--rg-border)] transition">
 <Eye className="inline w-4 h-4 mr-1.5" />{t.preview}
          </button>
        </section>
      )}

      {/* Step fields (existing editor, filtered) */}
      {STEP_SECTIONS[step].length > 0 && (
        <CVEditor key={step} data={data} onChange={onChange} onOpenCrop={onOpenCrop}
          onOpenSuggestions={onOpenSuggestions} onOpenTemplates={onOpenTemplates} lang={lang}
          onlySections={STEP_SECTIONS[step]} />
      )}

      {/* Sticky Back / Skip / Next */}
      <nav aria-label={t.step}
 className="no-print fixed lg:sticky bottom-0 left-0 right-0 z-30 mt-4 px-4 py-3 bg-white/90 dark:bg-[#0a1128]/90 border-t border-[var(--rg-border)] dark:border-[var(--rg-surface-2)]">
 <div className="flex items-center gap-2 max-w-3xl mx-auto">
          <button type="button" onClick={() => go(stepIdx - 1)} disabled={stepIdx === 0}
 className="flex items-center gap-1.5 px-4 py-3 min-h-[48px] rounded-lg text-sm font-bold bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] text-slate-700 dark:text-slate-200 disabled:opacity-40 transition">
 <ArrowLeft className="w-4 h-4" />{t.back}
          </button>
          {OPTIONAL_STEPS.includes(step) && (
            <button type="button" onClick={() => go(stepIdx + 1)}
 className="px-3 py-3 min-h-[48px] rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-[var(--rg-accent)] transition">
              {t.skip}
            </button>
          )}
          <button type="button" onClick={() => go(stepIdx + 1)} disabled={stepIdx === WIZARD_STEPS.length - 1}
 className="flex-1 flex items-center justify-center gap-1.5 px-4 py-3 min-h-[48px] rounded-lg text-sm font-extrabold rg-btn-primary text-white disabled:opacity-40 transition">
 {t.next}<ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </nav>
    </div>
  );
};
