import React from 'react';
import { FileText, IdCard, Award, ShieldCheck, Sparkles, X, LayoutTemplate, PenLine, Download } from 'lucide-react';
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
  return (
    <section className="no-print relative overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-950 to-emerald-950 text-white border-b border-slate-800">
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl" />
      <button onClick={onDismiss} aria-label={bn ? 'বন্ধ করুন' : 'Dismiss welcome'} className="absolute top-3 right-3 z-10 p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition">
        <X className="w-4 h-4" />
      </button>
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/15"><Sparkles className="w-3.5 h-3.5 text-amber-300" />{total} {bn ? 'টেমপ্লেট' : 'templates'}</span>
          <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15">{CV_TEMPLATES.length} CV</span>
          <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15">{ID_CARD_TEMPLATES.length} ID</span>
          <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15">{CERTIFICATE_TEMPLATES.length} {bn ? 'সার্টিফিকেট' : 'certificates'}</span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-emerald-200"><ShieldCheck className="w-3.5 h-3.5" />{bn ? '১০০% ফ্রি · ডেটা আপনার ব্রাউজারেই থাকে' : '100% free · your data stays in your browser'}</span>
        </div>
        <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight max-w-3xl">
          {bn ? 'মিনিটেই প্রফেশনাল CV, ID কার্ড আর সার্টিফিকেট বানান' : 'Build a professional CV, ID card & certificate in minutes'}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
          {bn ? 'কোনো সাইন-আপ নেই, কোনো সার্ভারে ডেটা যায় না। টেমপ্লেট বাছুন, তথ্য লিখুন, PDF ডাউনলোড করুন।' : 'No sign-up, nothing uploaded to a server. Pick a template, fill in your details, download a print-ready PDF.'}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => onStart('cv-builder')} className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm shadow-lg shadow-indigo-950/40 transition active:scale-95">
            <FileText className="w-4 h-4" />{bn ? 'CV বানানো শুরু করুন' : 'Start building my CV'}
          </button>
          <button onClick={onBrowseTemplates} className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 font-semibold text-sm transition active:scale-95">
            <LayoutTemplate className="w-4 h-4" />{bn ? 'টেমপ্লেট দেখুন' : 'Browse templates'}
          </button>
          <button onClick={() => onStart('id-creator')} className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 font-medium text-sm transition active:scale-95">
            <IdCard className="w-4 h-4" />{bn ? 'ID কার্ড' : 'ID card'}
          </button>
          <button onClick={() => onStart('certificate-maker')} className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 font-medium text-sm transition active:scale-95">
            <Award className="w-4 h-4" />{bn ? 'সার্টিফিকেট' : 'Certificate'}
          </button>
        </div>
        <ol className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-3xl">
          {steps.map((s, i) => (
            <li key={s.en} className="flex items-center gap-3 rounded-xl bg-white/[0.06] border border-white/10 px-3.5 py-3">
              <span className="flex items-center justify-center w-8 h-8 shrink-0 rounded-full bg-indigo-600/80 font-bold text-sm">{i + 1}</span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 font-semibold text-sm"><s.icon className="w-4 h-4 text-indigo-300 shrink-0" />{bn ? s.bn : s.en}</span>
                <span className="block text-xs text-slate-400 truncate">{bn ? s.bnSub : s.enSub}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
