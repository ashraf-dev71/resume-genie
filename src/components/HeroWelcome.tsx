import React from 'react';
import { FileText, IdCard, Award, ShieldCheck, X, LayoutTemplate, PenLine, Download, Gauge } from 'lucide-react';
import { AppTab, Language } from '../types';
import { CV_TEMPLATES } from '../data/templates';
import { ID_CARD_TEMPLATES } from '../data/idCardTemplates';
import { CERTIFICATE_TEMPLATES } from '../data/certificateTemplates';
import { Logo } from './Logo';

interface HeroWelcomeProps {
  lang: Language;
  onDismiss: () => void;
  onStart: (tab: AppTab) => void;
  onBrowseTemplates: () => void;
}

export const HeroWelcome: React.FC<HeroWelcomeProps> = ({ lang, onDismiss, onStart, onBrowseTemplates }) => {
  const bn = lang === 'bn';
  const total = CV_TEMPLATES.length + ID_CARD_TEMPLATES.length + CERTIFICATE_TEMPLATES.length;
  const steps = [
    { icon: LayoutTemplate, en: 'Pick a template', bn: 'টেমপ্লেট বাছুন', enSub: `${CV_TEMPLATES.length} CV designs`, bnSub: `${CV_TEMPLATES.length}টি CV ডিজাইন` },
    { icon: PenLine, en: 'Fill in your info', bn: 'তথ্য লিখুন', enSub: 'Live preview as you type', bnSub: 'লিখলেই লাইভ প্রিভিউ' },
    { icon: Download, en: 'Download PDF', bn: 'PDF ডাউনলোড', enSub: 'Print-ready A4 & CR80', bnSub: 'প্রিন্ট-রেডি A4 ও CR80' },
  ];
  const tools = [
    { icon: FileText, tab: 'cv-builder' as AppTab, count: CV_TEMPLATES.length, short: 'CV', en: 'Templates', bn: 'টেমপ্লেট' },
    { icon: IdCard, tab: 'id-creator' as AppTab, count: ID_CARD_TEMPLATES.length, short: 'ID', en: 'Cards', bn: 'কার্ড' },
    { icon: Award, tab: 'certificate-maker' as AppTab, count: CERTIFICATE_TEMPLATES.length, short: bn ? 'সার্টি.' : 'Cert.', en: 'Designs', bn: 'ডিজাইন' },
  ];
  return (
    <section className="no-print rg-hero relative">
      <button onClick={onDismiss} aria-label={bn ? 'বন্ধ করুন' : 'Dismiss welcome'} className="absolute top-3 right-3 z-10 p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-500 hover:text-slate-800 dark:text-slate-300 dark:hover:text-white hover:bg-[var(--rg-hover)] transition">
        <X className="w-4 h-4" />
      </button>
      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 text-center">
        <Logo className="w-16 h-16 mx-auto mb-4" />
        <p className="rg-eyebrow">✦ {bn ? 'প্রিমিয়াম CV স্টুডিও' : 'PREMIUM CV STUDIO'} ✦</p>
        <h1 className="mt-3 text-[32px] sm:text-5xl font-black tracking-tight leading-[1.15]">
          {bn ? <>আপনার ক্যারিয়ার,<br /><span className="rg-gold-text">সুন্দরভাবে উপস্থাপিত।</span></> : <>Your career,<br /><span className="rg-gold-text">beautifully presented.</span></>}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-[#c9c4b4]">
          {total} {bn ? 'টেমপ্লেট' : 'templates'} · CV, ID {bn ? 'কার্ড ও সার্টিফিকেট' : 'card & certificate'} · English + বাংলা
        </p>
        <div className="mt-6 flex flex-col items-center gap-2">
          <button onClick={() => onStart('cv-builder')} className="rg-btn-primary inline-flex items-center justify-center gap-2 px-8 py-3.5 min-h-[52px] w-full max-w-[280px] text-base">
            ▶ {bn ? 'আমার CV বানাই' : 'Create My CV'}
          </button>
          <p className="text-[11px] text-slate-500 dark:text-[#8f8a7a]">{bn ? 'ফ্রি · সাইন-আপ নেই · PDF ডাউনলোড' : 'Free · No sign-up · PDF download'}</p>
          <button onClick={onBrowseTemplates} className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full font-semibold text-sm border border-[var(--rg-border)] hover:bg-[var(--rg-hover)] transition">
            <LayoutTemplate className="w-4 h-4" />{bn ? 'টেমপ্লেট দেখুন' : 'Browse templates'}
          </button>
        </div>
        <div className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-3 text-left" aria-label={bn ? 'টুলসমূহ' : 'Tools'}>
          {tools.map((b) => (
            <button key={b.en} onClick={() => onStart(b.tab)} className="rg-bento p-3 sm:p-4 text-center min-h-[40px]">
              <b.icon className="w-5 h-5 mx-auto text-[var(--rg-accent)]" />
              <span className="block mt-1.5 text-base sm:text-lg font-extrabold tabular-nums leading-none">{b.count} {b.short}</span>
              <span className="block mt-1 text-[11px] sm:text-xs text-slate-600 dark:text-[#a49e8c]">{bn ? b.bn : b.en}</span>
            </button>
          ))}
        </div>
        <ol className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          {steps.map((s, i) => (
            <li key={s.en} className="flex items-start gap-3 p-4 rounded-2xl border border-[var(--rg-border)] bg-[var(--rg-surface)] dark:bg-white/5">
              <span className="text-sm font-extrabold text-[var(--rg-accent)] tabular-nums">{i + 1}.</span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 font-semibold text-sm"><s.icon className="w-4 h-4 text-[var(--rg-accent)] shrink-0" />{bn ? s.bn : s.en}</span>
                <span className="block mt-0.5 text-sm text-slate-500 dark:text-slate-400">{bn ? s.bnSub : s.enSub}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-300">
          <button onClick={() => onStart('cv-builder')} className="inline-flex items-center gap-1.5 min-h-[40px] hover:text-[var(--rg-accent)] transition">
            <Gauge className="w-4 h-4" />{bn ? 'ATS চেকার — স্কোর + কিওয়ার্ড ম্যাচ, ফ্রি' : 'ATS checker — score + keyword match, free'}
          </button>
          <span className="inline-flex items-center gap-1.5 min-h-[40px]">
            <ShieldCheck className="w-4 h-4" />{bn ? 'প্রাইভেট — ডেটা আপনার ডিভাইসেই থাকে' : 'Private — data never leaves your device'}
          </span>
        </div>
      </div>
    </section>
  );
};
