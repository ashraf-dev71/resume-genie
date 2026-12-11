import React from 'react';
import { FileText, IdCard, Award, ShieldCheck, Sparkles, X, LayoutTemplate, PenLine, Download, ArrowRight, BadgeCheck, Gauge, Languages } from 'lucide-react';
import { AppTab, Language } from '../types';
import { CV_TEMPLATES } from '../data/templates';
import { ID_CARD_TEMPLATES } from '../data/idCardTemplates';
import { CERTIFICATE_TEMPLATES } from '../data/certificateTemplates';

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
  const bento = [
    { icon: FileText, tab: 'cv-builder' as AppTab, count: CV_TEMPLATES.length, en: 'CV templates', bn: 'CV টেমপ্লেট', grad: 'from-indigo-500 to-violet-500' },
    { icon: IdCard, tab: 'id-creator' as AppTab, count: ID_CARD_TEMPLATES.length, en: 'ID card designs', bn: 'ID কার্ড ডিজাইন', grad: 'from-cyan-500 to-sky-500' },
    { icon: Award, tab: 'certificate-maker' as AppTab, count: CERTIFICATE_TEMPLATES.length, en: 'Certificates', bn: 'সার্টিফিকেট', grad: 'from-fuchsia-500 to-pink-500' },
  ];
  return (
    <section className="no-print rg-hero relative overflow-hidden border-b border-white/10">
      <div className="pointer-events-none absolute -top-28 right-[12%] w-80 h-80 rounded-full bg-fuchsia-500/25 blur-3xl rg-float" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-36 left-[6%] w-80 h-80 rounded-full bg-cyan-400/20 blur-3xl" aria-hidden="true" />
      <button onClick={onDismiss} aria-label={bn ? 'বন্ধ করুন' : 'Dismiss welcome'} className="absolute top-3 right-3 z-10 p-2.5 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-slate-200 hover:text-white hover:bg-white/15 border border-white/15 backdrop-blur transition active:scale-95">
        <X className="w-4 h-4" />
      </button>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 grid lg:grid-cols-[1.25fr_.9fr] gap-8 items-center">
        <div className="rg-rise min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="rg-chip inline-flex items-center gap-1.5 px-3 py-1.5"><Sparkles className="w-3.5 h-3.5 text-amber-300" />{total} {bn ? 'টেমপ্লেট' : 'templates'} 😎</span>
            <span className="rg-chip inline-flex items-center gap-1.5 px-3 py-1.5 text-emerald-200"><ShieldCheck className="w-3.5 h-3.5" />{bn ? '১০০% ফ্রি · ডেটা আপনার ব্রাউজারেই থাকে' : '100% free · your data stays in your browser'}</span>
            <span className="rg-chip inline-flex items-center gap-1.5 px-3 py-1.5 text-cyan-200"><BadgeCheck className="w-3.5 h-3.5" />ATS-ready</span>
            <span className="rg-chip inline-flex items-center gap-1.5 px-3 py-1.5 text-violet-200"><Languages className="w-3.5 h-3.5" />{bn ? 'বাংলা + English' : 'Bangla + English'}</span>
          </div>
          <h1 className="mt-5 text-[2rem] leading-[1.08] sm:text-5xl lg:text-[3.4rem] font-black tracking-tight">
            {bn ? <>মিনিটেই <span className="rg-gradient-text">প্রফেশনাল CV</span>, ID কার্ড আর সার্টিফিকেট</> : <>A professional <span className="rg-gradient-text">CV, ID card</span> &amp; certificate in minutes</>}
          </h1>
          <p className="mt-4 text-sm sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            {bn ? 'কোনো সাইন-আপ নেই, কোনো সার্ভারে ডেটা যায় না। টেমপ্লেট বাছুন, তথ্য লিখুন, PDF ডাউনলোড করুন।' : 'No sign-up, nothing uploaded to a server. Pick a template, fill in your details, download a print-ready PDF.'}
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button onClick={() => onStart('cv-builder')} className="rg-btn-primary inline-flex items-center gap-2 px-5 py-3 min-h-[48px] rounded-full font-bold text-sm">
              <FileText className="w-4 h-4" />{bn ? 'CV বানানো শুরু করুন' : 'Start building my CV'}<ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={onBrowseTemplates} className="rg-chip inline-flex items-center gap-2 px-5 py-3 min-h-[48px] rounded-full font-bold text-sm hover:bg-white/20 active:scale-95 transition">
              <LayoutTemplate className="w-4 h-4" />{bn ? 'টেমপ্লেট দেখুন' : 'Browse templates'}
            </button>
          </div>
          <ol className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {steps.map((s, i) => (
              <li key={s.en} className={`rg-bento rg-rise rg-rise-${i + 1} flex items-center gap-3 px-4 py-3.5`}>
                <span className="flex items-center justify-center w-9 h-9 shrink-0 rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 font-black text-sm shadow-lg shadow-fuchsia-950/40">{i + 1}</span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 font-bold text-sm"><s.icon className="w-4 h-4 text-cyan-300 shrink-0" />{bn ? s.bn : s.en}</span>
                  <span className="block text-xs text-slate-300/90 truncate">{bn ? s.bnSub : s.enSub}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rg-rise rg-rise-2 grid grid-cols-2 gap-3" aria-label={bn ? 'টুলসমূহ' : 'Tools'}>
          {bento.map((b, i) => (
            <button key={b.en} onClick={() => onStart(b.tab)} className={`rg-bento text-left p-5 min-h-[132px] flex flex-col justify-between active:scale-[.98] ${i === 0 ? 'col-span-2 min-h-[148px]' : ''}`}>
              <span className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${b.grad} flex items-center justify-center shadow-lg`}><b.icon className="w-5 h-5" /></span>
              <span>
                <span className="block text-3xl font-black tabular-nums leading-none">{b.count}</span>
                <span className="block mt-1.5 text-sm font-semibold text-slate-200">{bn ? b.bn : b.en}</span>
              </span>
            </button>
          ))}
          <button onClick={() => onStart('cv-builder')} className="rg-bento text-left p-5 min-h-[132px] flex flex-col justify-between active:scale-[.98]">
            <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg"><Gauge className="w-5 h-5" /></span>
            <span>
              <span className="block text-xl font-black leading-tight">{bn ? 'ATS চেকার' : 'ATS checker'}</span>
              <span className="block mt-1 text-xs text-slate-300">{bn ? 'স্কোর + কিওয়ার্ড ম্যাচ, ফ্রি' : 'Score + keyword match, free'}</span>
            </span>
          </button>
          <div className="rg-bento p-5 min-h-[132px] flex flex-col justify-between">
            <ShieldCheck className="w-6 h-6 text-emerald-300" />
            <span>
              <span className="block text-xl font-black leading-tight">{bn ? 'প্রাইভেট' : 'Private'}</span>
              <span className="block mt-1 text-xs text-slate-300">{bn ? 'ডেটা ডিভাইসেই থাকে' : 'Data never leaves your device'}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
