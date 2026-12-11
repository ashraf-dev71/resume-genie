import React from 'react';
import { 
  FileText, 
  CreditCard, 
  Award, 
  ScrollText, 
  Globe, 
  ShieldCheck, 
  Printer, 
  Download,
  CheckCircle2,
  Sun,
  Moon,
  Loader2
} from 'lucide-react';
import { AppTab, Language } from '../types';
import { TRANSLATIONS } from '../data/i18n';

interface NavbarProps {
  activeTab: AppTab;
  setActiveTab?: (tab: AppTab) => void;
  onTabChange?: (tab: AppTab) => void;
  lang: Language;
  setLang?: (lang: Language) => void;
  onToggleLanguage?: () => void;
  onOpenDisclaimer: () => void;
  onExport?: () => void;
  onDownloadPDF?: () => void;
  onPrint?: () => void;
  isSaved: boolean;
  lastSavedAt?: Date | null;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onTabChange,
  lang,
  setLang,
  onToggleLanguage,
  onOpenDisclaimer,
  onExport,
  onDownloadPDF,
  onPrint,
  isSaved,
  lastSavedAt,
  theme = 'dark',
  onToggleTheme,
}) => {
  const t = TRANSLATIONS[lang];

  const handleTabClick = (tabId: AppTab) => {
    if (onTabChange) {
      onTabChange(tabId);
    } else if (setActiveTab) {
      setActiveTab(tabId);
    }
  };

  const handleLanguageToggle = () => {
    if (onToggleLanguage) {
      onToggleLanguage();
    } else if (setLang) {
      setLang(lang === 'en' ? 'bn' : 'en');
    }
  };

  const tabs: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'cv-builder', label: t.tabs.cvBuilder, icon: <FileText className="w-4 h-4" /> },
    { id: 'id-creator', label: t.tabs.idCreator, icon: <CreditCard className="w-4 h-4" /> },
    { id: 'skill-badges', label: t.tabs.skillBadges, icon: <Award className="w-4 h-4" /> },
    { id: 'certificate-maker', label: t.tabs.certificateMaker, icon: <ScrollText className="w-4 h-4" /> },
  ];

  return (
    <header className="no-print sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-sm shadow-indigo-500/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">
                  ResumeGenie
                </span>
                <span className="hidden sm:inline text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                  v2.0
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                {lang === 'bn' ? 'ATS CV ও স্টুডেন্ট ID ক্রিয়েটর' : 'ATS CV & Student ID Creator'}
              </p>
            </div>
          </div>

          {/* Module Navigation Pills */}
          <nav aria-label={lang === 'bn' ? 'প্রধান মেনু' : 'Main navigation'} className="hidden md:flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => handleTabClick(tab.id)} aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200/80 dark:border-slate-700 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-700/40'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Action Tools & Controls */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Auto-save status */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/50">
              {isSaved ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> : <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              <span aria-live="polite">{isSaved
                ? `${t.actions.autoSaved}${lastSavedAt ? ` · ${lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}`
                : (lang === 'bn' ? 'সেভ হচ্ছে…' : 'Saving…')}</span>
            </div>

            {/* Language toggle */}
            <button type="button" onClick={handleLanguageToggle}
              aria-label={lang === 'en' ? 'Switch language to Bengali' : 'ভাষা English করুন'}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition min-h-[38px]">
              <Globe className="w-4 h-4 text-indigo-500" aria-hidden="true" />
              <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
            </button>
            {/* Theme toggle */}
            <button type="button" onClick={onToggleTheme}
              aria-label={theme === 'dark' ? (lang === 'bn' ? 'লাইট মোড চালু করুন' : 'Switch to light mode') : (lang === 'bn' ? 'ডার্ক মোড চালু করুন' : 'Switch to dark mode')}
              aria-pressed={theme === 'dark'}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition min-h-[38px] min-w-[38px] flex items-center justify-center">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" /> : <Moon className="w-4 h-4 text-indigo-600" aria-hidden="true" />}
            </button>

            {/* Legal / Disclaimer Notice */}
            <button
              id="btn-disclaimer-modal"
              onClick={onOpenDisclaimer}
              className="hidden sm:flex p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition"
              title={t.actions.disclaimer} aria-label={t.actions.disclaimer}
            >
              <ShieldCheck className="w-4 h-4 text-amber-500" />
            </button>

            {/* Download PDF Primary Button */}
            <button
              id="btn-navbar-download-pdf"
              onClick={onDownloadPDF || onExport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition active:scale-95 cursor-pointer"
              title="Download Document as PDF"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">{t.actions.downloadPdf}</span>
              <span className="sm:hidden">PDF</span>
            </button>

            {/* Print Button */}
            <button
              id="btn-navbar-print"
              onClick={onPrint || onExport}
              className="hidden sm:flex p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
              title={t.actions.print} aria-label={t.actions.print}
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Mobile Navigation Row */}
        <div className="md:hidden flex items-center justify-between overflow-x-auto py-2 gap-1 border-t border-slate-100 dark:border-slate-800">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs whitespace-nowrap ${
                  isActive
                    ? 'bg-indigo-600 text-white font-medium shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
