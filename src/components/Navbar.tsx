import React from 'react';
import { 
  FileText, 
  CreditCard, 
  Award, 
  ScrollText,
  LayoutDashboard,
  Mail,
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
import { routeForTab } from '../lib/router';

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
  saveFailed?: boolean;
  lastSavedAt?: Date | null;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  lang,
  setLang,
  onToggleLanguage,
  onOpenDisclaimer,
  onExport,
  onDownloadPDF,
  onPrint,
  isSaved,
  saveFailed = false,
  lastSavedAt,
  theme = 'dark',
  onToggleTheme,
}) => {
  const t = TRANSLATIONS[lang];

  const handleLanguageToggle = () => {
    if (onToggleLanguage) {
      onToggleLanguage();
    } else if (setLang) {
      setLang(lang === 'en' ? 'bn' : 'en');
    }
  };

  const tabs: { id: AppTab; label: string; icon: React.ReactNode }[] = [
 { id: 'dashboard', label: t.tabs.dashboard, icon: <LayoutDashboard className="w-4 h-4" />},
 { id: 'cv-builder', label: t.tabs.cvBuilder, icon: <FileText className="w-4 h-4" />},
 { id: 'cover-letter', label: t.tabs.coverLetter, icon: <Mail className="w-4 h-4" />},
 { id: 'id-creator', label: t.tabs.idCreator, icon: <CreditCard className="w-4 h-4" />},
 { id: 'skill-badges', label: t.tabs.skillBadges, icon: <Award className="w-4 h-4" />},
 { id: 'certificate-maker', label: t.tabs.certificateMaker, icon: <ScrollText className="w-4 h-4" />},
  ];

  return (
 <header className="no-print rg-nav sticky top-0 z-40 w-full transition-colors">
 <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
 <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Name */}
 <a href={routeForTab('dashboard')} aria-label="ResumeGenie home" className="flex items-center gap-3 shrink-0">
 <div className="rg-logo w-11 h-11 rounded-[11px] flex items-center justify-center shrink-0 text-lg" aria-hidden="true">R
            </div>
            <div>
 <div className="flex items-center gap-2">
 <span className="font-bold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-white">Resume<span className="text-[var(--rg-accent)]">Genie</span></span>
 <span className="hidden sm:inline text-xs font-semibold px-2 py-0.5 rounded-md bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] border border-[var(--rg-border)]/60 dark:border-[var(--rg-border)]/60">
                  v4.2
                </span>
              </div>
 <p className="text-xs text-slate-500 dark:text-slate-400 hidden lg:block">
                {lang === 'bn' ? 'ATS CV ও স্টুডেন্ট ID ক্রিয়েটর' : 'ATS CV & Student ID Creator'}
              </p>
            </div>
          </a>

          {/* Module Navigation Pills */}
 <nav aria-label={lang === 'bn' ? 'প্রধান মেনু' : 'Main navigation'} className="rg-segmented hidden xl:flex items-center gap-1">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <a
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  href={routeForTab(tab.id)} aria-current={isActive ? 'page' : undefined}
 className={`rg-tab flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-semibold ${
                    isActive ? 'rg-tab-active' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Action Tools & Controls */}
 <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Auto-save status */}
 <div className={`hidden xl:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border ${saveFailed ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900' : 'text-[#0f7b6c] dark:text-[#4dab9a] bg-[#edf3f1] border-[#cfe0db]'}`}>
 {saveFailed ? <span aria-hidden="true">⚠</span> : isSaved ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> : <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              <span aria-live="polite">{saveFailed
                ? (lang === 'bn' ? 'সেভ হয়নি — জায়গা খালি করুন' : 'Save failed — storage full?')
                : isSaved
                ? `${t.actions.autoSaved}${lastSavedAt ? ` · ${lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}`
                : (lang === 'bn' ? 'সেভ হচ্ছে…' : 'Saving…')}</span>
            </div>

            {/* Language toggle */}
            <button type="button" onClick={handleLanguageToggle}
              aria-label={lang === 'en' ? 'Website language: switch to Bangla' : 'ওয়েবসাইটের ভাষা: English করুন'}
 className="rg-icon-btn flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 text-xs font-bold text-slate-700 dark:text-[#f6e27a] border border-[var(--rg-border)] min-h-[40px]">
 <Globe className="w-4 h-4 text-[var(--rg-accent)]" aria-hidden="true" />
              <span className="hidden sm:inline">{lang === 'en' ? 'Website: বাংলা' : 'ওয়েবসাইট: English'}</span><span className="sm:hidden">{lang === 'en' ? 'বাংলা' : 'EN'}</span>
            </button>
            {/* Theme toggle */}
            <button type="button" onClick={onToggleTheme}
              aria-label={theme === 'dark' ? (lang === 'bn' ? 'লাইট মোড চালু করুন' : 'Switch to light mode') : (lang === 'bn' ? 'ডার্ক মোড চালু করুন' : 'Switch to dark mode')}
              aria-pressed={theme === 'dark'}
 className="rg-icon-btn p-2 text-slate-600 dark:text-slate-300 min-h-[40px] min-w-[40px] flex items-center justify-center">
 {theme === 'dark' ? <Sun className="w-4 h-4 text-gray-400" aria-hidden="true" /> : <Moon className="w-4 h-4 text-[var(--rg-accent)]" aria-hidden="true" />}
            </button>

            {/* Legal / Disclaimer Notice */}
            <button
              id="btn-disclaimer-modal"
              onClick={onOpenDisclaimer}
 className="rg-icon-btn hidden sm:flex p-2 min-h-[40px] min-w-[40px] items-center justify-center text-slate-600 dark:text-slate-300"
              title={t.actions.disclaimer} aria-label={t.actions.disclaimer}
            >
 <ShieldCheck className="w-4 h-4 text-gray-500" />
            </button>

            {/* Download PDF Primary Button (hidden where nothing is printable) */}
            {activeTab !== 'dashboard' && activeTab !== 'skill-badges' && (<>
            <button
              id="btn-navbar-download-pdf"
              onClick={onDownloadPDF || onExport}
 className="rg-btn-primary flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md text-xs font-bold cursor-pointer"
              title={lang === 'bn' ? 'PDF হিসেবে ডকুমেন্ট ডাউনলোড করুন' : 'Download Document as PDF'}
            >
 <Download className="w-4 h-4" />
 <span className="hidden sm:inline">{t.actions.downloadPdf}</span>
 <span className="sm:hidden">PDF</span>
            </button>

            {/* Print Button */}
            <button
              id="btn-navbar-print"
              onClick={onPrint || onExport}
 className="rg-icon-btn hidden sm:flex p-2 min-h-[40px] min-w-[40px] items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
              title={t.actions.print} aria-label={t.actions.print}
            >
 <Printer className="w-4 h-4" />
            </button>
            </>)}
          </div>

        </div>

        {/* Mobile Navigation Row */}
 <div className="xl:hidden rg-segmented flex items-center overflow-x-auto my-2 gap-1 no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <a
                key={tab.id}
                href={routeForTab(tab.id)} aria-current={isActive ? 'page' : undefined}
 className={`rg-tab flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold whitespace-nowrap ${
                  isActive ? 'rg-tab-active' : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </a>
            );
          })}
        </div>
      </div>
    </header>
  );
};
