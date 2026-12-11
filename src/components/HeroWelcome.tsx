import React from 'react';
import { FileText, IdCard, Award, ShieldCheck, X, LayoutTemplate, PenLine, Download, ArrowRight, Gauge } from 'lucide-react';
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
  const tools = [
    { icon: FileText, tab: 'cv-builder' as AppTab, count: CV_TEMPLATES.length, en: 'CV templates', bn: 'CV টেমপ্লেট' },
    { icon: IdCard, tab: 'id-creator' as AppTab, count: ID_CARD_TEMPLATES.length, en: 'ID card designs', bn: 'ID কার্ড ডিজাইন' },
    { icon: Award, tab: 'certificate-maker' as AppTab, count: CERTIFICATE_TEMPLATES.length, en: 'Certificates', bn: 'সার্টিফিকেট' },
  ];
  return (
    <section className="no-print rg-hero relative">
      <button onClick={onDismiss} aria-label={bn ? 'বন্ধ করুন' : 'Dismiss welcome'} className="absolute top-3 right-3 z-10 p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-md text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-black/5 dark:hover:bg-white/10 transition">
        <X className="w-4 h-4" />
      </button>
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {total} {bn ? 'টেমপ্লেট' : 'templates'} · {bn ? '১০০% ফ্রি' : '100% free'} · ATS-ready · {bn ? 'বাংলা + English' : 'Bangla + English'}
        </p>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight leading-tight max-w-2xl">
          {bn ? 'মিনিটেই প্রফেশনাল CV, ID কার্ড আর সার্টিফিকেট' : 'A professional CV, ID card & certificate in minutes'}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
          {bn ? 'কোনো সাইন-আপ নেই, কোনো সার্ভারে ডেটা যায় না। টেমপ্লেট বাছুন, তথ্য লিখুন, PDF ডাউনলোড করুন।' : 'No sign-up, nothing uploaded to a server. Pick a template, fill in your details, download a print-ready PDF.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button onClick={() => onStart('cv-builder')} className="rg-btn-primary inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] font-medium text-sm">
            <FileText className="w-4 h-4" />{bn ? 'CV বানানো শুরু করুন' : 'Start building my CV'}<ArrowRight className="w-4 h-4" />
          </button>
          <button onClick={onBrowseTemplates} className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-md font-medium text-sm border border-[#d9d9d6] dark:border-[#3a3a3a] hover:bg-black/5 dark:hover:bg-white/10 transition">
            <LayoutTemplate className="w-4 h-4" />{bn ? 'টেমপ্লেট দেখুন' : 'Browse templates'}
          </button>
        </div>
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label={bn ? 'টুলসমূহ' : 'Tools'}>
          {tools.map((b) => (
            <button key={b.en} onClick={() => onStart(b.tab)} className="rg-bento text-left p-4 flex items-start gap-3">
              <b.icon className="w-5 h-5 mt-0.5 shrink-0 text-slate-500 dark:text-slate-400" />
              <span>
                <span className="block text-xl font-semibold tabular-nums leading-none">{b.count}</span>
                <span className="block mt-1 text-sm text-slate-600 dark:text-slate-400">{bn ? b.bn : b.en}</span>
              </span>
            </button>
          ))}
        </div>
        <ol className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {steps.map((s, i) => (
            <li key={s.en} className="flex items-start gap-3 p-4 rounded-lg border border-[#e9e9e7] dark:border-[#2f2f2f]">
              <span className="text-sm font-semibold text-slate-400 tabular-nums">{i + 1}.</span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 font-medium text-sm"><s.icon className="w-4 h-4 text-slate-500 shrink-0" />{bn ? s.bn : s.en}</span>
                <span className="block mt-0.5 text-sm text-slate-500 dark:text-slate-400">{bn ? s.bnSub : s.enSub}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
          <button onClick={() => onStart('cv-builder')} className="inline-flex items-center gap-1.5 hover:text-[#2383e2] transition">
            <Gauge className="w-4 h-4" />{bn ? 'ATS চেকার — স্কোর + কিওয়ার্ড ম্যাচ, ফ্রি' : 'ATS checker — score + keyword match, free'}
          </button>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />{bn ? 'প্রাইভেট — ডেটা আপনার ডিভাইসেই থাকে' : 'Private — data never leaves your device'}
          </span>
        </div>
      </div>
    </section>
  );
};
