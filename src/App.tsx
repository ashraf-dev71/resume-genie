import React, { useState, useEffect, Suspense, lazy, useCallback, useRef } from 'react';
import { 
  Navbar 
} from './components/Navbar';
import {
  CVWizard
} from './components/CVBuilder/CVWizard';
import { 
  CVPreview 
} from './components/CVBuilder/CVPreview';
import { 
  AppTab, 
  Language, 
  CVData, 
  CVTemplate,
  IDCardTemplate,
  CertificateTemplate,
  StudentIDData, 
  SkillBadge, 
  CertificateData, 
  RoleSuggestion 
} from './types';
import { 
  INITIAL_CV_DATA, 
  INITIAL_STUDENT_ID_DATA, 
  INITIAL_SKILL_BADGES, 
  INITIAL_CERTIFICATE_DATA 
} from './data/initialData';
import { 
  loadFromLocalStorage, 
  saveToLocalStorage, 
  triggerPrint 
} from './utils/helpers';
import { Edit3, Eye, CircleHelp, Undo2, Redo2, ArrowUp, ArrowDown } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import {
  loadCVLibrary, loadCoverLibrary, blankCVData, defaultCoverLetter, duplicateDocument,
  removeDocument, renameDocument, serializeBackup, parseImport, downloadTextFile, uid,
  CV_LIBRARY_KEY, COVER_LIBRARY_KEY, type CVLibrary, type CoverLibrary, type CoverLetterData,
} from './lib/documents';
import { HeroWelcome } from './components/HeroWelcome';
import { parseRoute, isKnownRoute, routeForTab, pageTitle, PAGE_TITLES } from './lib/router';
// Heavy tabs/modals load on demand (code splitting) — CV builder stays in the initial bundle.
const DisclaimerModal = lazy(() => import('./components/DisclaimerModal').then(m => ({ default: m.DisclaimerModal })));
const ImageCropperModal = lazy(() => import('./components/ImageCropperModal').then(m => ({ default: m.ImageCropperModal })));
const SignatureCanvas = lazy(() => import('./components/SignatureCanvas').then(m => ({ default: m.SignatureCanvas })));
const CVTemplateModal = lazy(() => import('./components/CVBuilder/CVTemplateModal').then(m => ({ default: m.CVTemplateModal })));
const CVSuggestionsModal = lazy(() => import('./components/CVBuilder/CVSuggestionsModal').then(m => ({ default: m.CVSuggestionsModal })));
const IDCardEditor = lazy(() => import('./components/IDCardCreator/IDCardEditor').then(m => ({ default: m.IDCardEditor })));
const IDCardPreview = lazy(() => import('./components/IDCardCreator/IDCardPreview').then(m => ({ default: m.IDCardPreview })));
const SkillBadgesManager = lazy(() => import('./components/SkillBadges/SkillBadgesManager').then(m => ({ default: m.SkillBadgesManager })));
const CertificateMaker = lazy(() => import('./components/CertificateMaker/CertificateMaker').then(m => ({ default: m.CertificateMaker })));
const IDCardTemplateModal = lazy(() => import('./components/IDCardCreator/IDCardTemplateModal').then(m => ({ default: m.IDCardTemplateModal })));
const CertificateTemplateModal = lazy(() => import('./components/CertificateMaker/CertificateTemplateModal').then(m => ({ default: m.CertificateTemplateModal })));
const CoverLetterBuilder = lazy(() => import('./components/CoverLetter/CoverLetterBuilder').then(m => ({ default: m.CoverLetterBuilder })));

const TabSkeleton = () => (
  <div className="flex-1 p-4 sm:p-6 space-y-4" role="status" aria-label="Loading">
    <div className="rg-skeleton h-10 w-64" /><div className="rg-skeleton h-64 w-full" /><div className="rg-skeleton h-40 w-full" />
  </div>
);


const CV_STORAGE_KEY = 'resumegenie_cv_data_v1';
const ID_STORAGE_KEY = 'resumegenie_id_data_v1';
const BADGES_STORAGE_KEY = 'resumegenie_badges_data_v1';
const CERT_STORAGE_KEY = 'resumegenie_cert_data_v1';
const LANG_STORAGE_KEY = 'resumegenie_lang_v2';
const THEME_STORAGE_KEY = 'resumegenie_theme_v2';
const HERO_STORAGE_KEY = 'resumegenie_hero_dismissed_v1';

export default function App() {
  // App state
  const [mobileViewMode, setMobileViewMode] = useState<'editor' | 'preview'>('editor');
  // Separate page per feature via hash routing (#/cv, #/id-card, ...):
  // deep links, refresh and browser Back/Forward all work on GitHub Pages.
  const [activeTab, setActiveTab] = useState<AppTab>(() => parseRoute(window.location.hash));
  const pageHeadingRef = useRef<HTMLHeadingElement>(null);
  const navigate = useCallback((tab: AppTab) => {
    const route = routeForTab(tab);
    if (window.location.hash === route) {
      setActiveTab(tab);
      setMobileViewMode('editor');
    } else {
      window.location.hash = route; // hashchange handler updates the page
    }
  }, []);
  useEffect(() => {
    const onHashChange = () => {
      if (!isKnownRoute(window.location.hash)) {
        window.history.replaceState(null, '', routeForTab('dashboard'));
      }
      setActiveTab(parseRoute(window.location.hash));
      setMobileViewMode('editor');
      window.scrollTo({ top: 0, behavior: 'auto' });
      pageHeadingRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'bn' || saved === 'en') return saved;
    return navigator.language?.toLowerCase().startsWith('bn') ? 'bn' : 'en';
  });
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  }, [lang]);
  useEffect(() => { document.title = pageTitle(activeTab, lang); }, [activeTab, lang]);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [isSaved, setIsSaved] = useState<boolean>(true);
  const [showHero, setShowHero] = useState<boolean>(() => localStorage.getItem(HERO_STORAGE_KEY) !== '1');
  const dismissHero = () => { setShowHero(false); localStorage.setItem(HERO_STORAGE_KEY, '1'); };
  const startFromHero = (tab: AppTab) => { navigate(tab); };

  // Core Data models
  // Merge saved data over defaults: old/partial saved objects (missing newer
  // fields like fontSize) must never crash the editor or ATS checker.
  const [cvLibrary, setCvLibrary] = useState<CVLibrary>(() => loadCVLibrary(localStorage));
  const [cvData, setCvData] = useState<CVData>(() => {
    const lib = loadCVLibrary(localStorage);
    return (lib.documents.find((d) => d.id === lib.activeId) || lib.documents[0]).data;
  });
  const [coverLibrary, setCoverLibrary] = useState<CoverLibrary>(() => loadCoverLibrary(localStorage));
  const [coverData, setCoverData] = useState<CoverLetterData>(() => {
    const lib = loadCoverLibrary(localStorage);
    return (lib.documents.find((d) => d.id === lib.activeId) || lib.documents[0]).data;
  });
  // Undo/redo history for CV edits (coalesced while typing)
  const historyRef = useRef<{ past: CVData[]; future: CVData[]; lastPush: number; applying: boolean }>({ past: [], future: [], lastPush: 0, applying: false });
  const [, setHistoryTick] = useState(0);
  const [studentIdData, setStudentIdData] = useState<StudentIDData>(() => {
    const saved = loadFromLocalStorage<Partial<StudentIDData>>(ID_STORAGE_KEY, {});
    return { ...INITIAL_STUDENT_ID_DATA, ...saved };
  });
  const [skillBadges, setSkillBadges] = useState<SkillBadge[]>(() => {
    const saved = loadFromLocalStorage<SkillBadge[]>(BADGES_STORAGE_KEY, INITIAL_SKILL_BADGES);
    return Array.isArray(saved) ? saved : INITIAL_SKILL_BADGES;
  });
  const [certificateData, setCertificateData] = useState<CertificateData>(() => {
    const saved = loadFromLocalStorage<Partial<CertificateData>>(CERT_STORAGE_KEY, {});
    return { ...INITIAL_CERTIFICATE_DATA, ...saved };
  });

  // Modal states
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState<boolean>(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState<boolean>(false);
  const [isIdCardTemplateModalOpen, setIsIdCardTemplateModalOpen] = useState<boolean>(false);
  const [isCertificateTemplateModalOpen, setIsCertificateTemplateModalOpen] = useState<boolean>(false);
  const [isSuggestionsModalOpen, setIsSuggestionsModalOpen] = useState<boolean>(false);
  const [imageCropData, setImageCropData] = useState<{
    imageSrc: string;
    onSave: (cropped: string) => void;
  } | null>(null);
  const [signatureModal, setSignatureModal] = useState<{
    onSave: (sig: string) => void;
  } | null>(null);


  // Auto-save: active CV into library (v2) + legacy key (back-compat)
  useEffect(() => {
    saveToLocalStorage(CV_STORAGE_KEY, cvData);
    setCvLibrary((lib) => {
      const next = { ...lib, documents: lib.documents.map((d) => d.id === lib.activeId ? { ...d, data: cvData, updatedAt: Date.now() } : d) };
      saveToLocalStorage(CV_LIBRARY_KEY, next);
      return next;
    });
    setIsSaved(true);
    setLastSavedAt(new Date());
  }, [cvData]);
  useEffect(() => {
    setCoverLibrary((lib) => {
      const next = { ...lib, documents: lib.documents.map((d) => d.id === lib.activeId ? { ...d, data: coverData, updatedAt: Date.now() } : d) };
      saveToLocalStorage(COVER_LIBRARY_KEY, next);
      return next;
    });
  }, [coverData]);

  // Auto-save effect for ID Card
  useEffect(() => {
    saveToLocalStorage(ID_STORAGE_KEY, studentIdData);
    setIsSaved(true);
  }, [studentIdData]);

  // Auto-save effect for Badges
  useEffect(() => {
    saveToLocalStorage(BADGES_STORAGE_KEY, skillBadges);
    setIsSaved(true);
  }, [skillBadges]);

  // Auto-save effect for Certificate
  useEffect(() => {
    saveToLocalStorage(CERT_STORAGE_KEY, certificateData);
    setIsSaved(true);
  }, [certificateData]);

  const handleToggleLanguage = () => setLang((l) => (l === 'en' ? 'bn' : 'en'));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (imageCropData) setImageCropData(null);
      else if (signatureModal) setSignatureModal(null);
      else if (isSuggestionsModalOpen) setIsSuggestionsModalOpen(false);
      else if (isTemplateModalOpen) setIsTemplateModalOpen(false);
      else if (isIdCardTemplateModalOpen) setIsIdCardTemplateModalOpen(false);
      else if (isCertificateTemplateModalOpen) setIsCertificateTemplateModalOpen(false);
      else if (isDisclaimerOpen) setIsDisclaimerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [imageCropData, signatureModal, isSuggestionsModalOpen, isTemplateModalOpen, isIdCardTemplateModalOpen, isCertificateTemplateModalOpen, isDisclaimerOpen]);

  // CV Handlers
  const handleCvChange = (updated: CVData) => {
    setIsSaved(false);
    const h = historyRef.current;
    if (!h.applying && Date.now() - h.lastPush > 800) {
      h.past = [...h.past.slice(-49), cvData];
      h.future = [];
      h.lastPush = Date.now();
      setHistoryTick((n) => n + 1);
    }
    setCvData(updated);
  };
  const undoCV = () => {
    const h = historyRef.current;
    const prev = h.past[h.past.length - 1];
    if (!prev) return;
    h.past = h.past.slice(0, -1); h.future = [cvData, ...h.future];
    h.applying = true; setCvData(prev); h.applying = false; setHistoryTick((n) => n + 1);
  };
  const redoCV = () => {
    const h = historyRef.current;
    const next = h.future[0];
    if (!next) return;
    h.future = h.future.slice(1); h.past = [...h.past, cvData];
    h.applying = true; setCvData(next); h.applying = false; setHistoryTick((n) => n + 1);
  };
  const switchCV = (id: string) => {
    const doc = cvLibrary.documents.find((d) => d.id === id);
    if (!doc) return;
    historyRef.current = { past: [], future: [], lastPush: 0, applying: false };
    setCvLibrary((lib) => ({ ...lib, activeId: id }));
    setCvData(doc.data);
    navigate('cv-builder');
  };
  const newCV = () => {
    const doc = { id: uid('cv'), name: lang === 'bn' ? 'নতুন সিভি' : 'Untitled CV', updatedAt: Date.now(), data: blankCVData() };
    setCvLibrary((lib) => ({ activeId: doc.id, documents: [...lib.documents, doc] }));
    historyRef.current = { past: [], future: [], lastPush: 0, applying: false };
    setCvData(doc.data); navigate('cv-builder');
  };
  const switchCover = (id: string) => {
    const doc = coverLibrary.documents.find((d) => d.id === id);
    if (!doc) return;
    setCoverLibrary((lib) => ({ ...lib, activeId: id }));
    setCoverData(doc.data);
    navigate('cover-letter');
  };
  const newCover = () => {
    const doc = { id: uid('cover'), name: lang === 'bn' ? 'নতুন কভার লেটার' : 'Cover Letter', updatedAt: Date.now(), data: defaultCoverLetter(cvData) };
    setCoverLibrary((lib) => ({ activeId: doc.id, documents: [...lib.documents, doc] }));
    setCoverData(doc.data); navigate('cover-letter');
  };
  const exportBackup = () => {
    downloadTextFile('resumegenie-backup.json', serializeBackup(cvLibrary, coverLibrary));
    showToast(lang === 'bn' ? 'ব্যাকআপ ডাউনলোড হয়েছে ✓' : 'Backup downloaded ✓');
  };
  const importBackup = async (file: File) => {
    try {
      const parsed = parseImport(await file.text());
      if (parsed.cv) {
        setCvLibrary(parsed.cv);
        setCvData((parsed.cv.documents.find((d) => d.id === parsed.cv!.activeId) || parsed.cv.documents[0]).data);
      }
      if (parsed.cover) {
        setCoverLibrary(parsed.cover);
        setCoverData((parsed.cover.documents.find((d) => d.id === parsed.cover!.activeId) || parsed.cover.documents[0]).data);
      }
      showToast(lang === 'bn' ? 'ইমপোর্ট হয়েছে ✓' : 'Import successful ✓');
    } catch {
      showToast(lang === 'bn' ? 'ফাইলটি পড়া যায়নি — সঠিক ব্যাকআপ ফাইল দিন' : 'Could not read that file — choose a valid backup');
    }
  };
  const moveSection = (index: number, dir: -1 | 1) => {
    const order = [...(cvData.activeSectionsOrder || [])];
    const j = index + dir;
    if (j < 0 || j >= order.length) return;
    [order[index], order[j]] = [order[j], order[index]];
    handleCvChange({ ...cvData, activeSectionsOrder: order });
  };

  const handleSelectTemplate = (template: CVTemplate) => {
    setCvData((prev) => ({
      ...prev,
      selectedTemplateId: template.id,
      primaryColor: template.primaryColor,
      secondaryColor: template.secondaryColor,
      fontFamily: template.fontFamily,
      showPhoto: template.hasPhoto,
    }));
  };

  const handleSelectIdCardTemplate = (template: IDCardTemplate) => {
    setIsSaved(false);
    setStudentIdData((prev) => ({
      ...prev,
      selectedTemplateId: template.id,
      layout: template.layout,
      designType: template.designType,
      primaryColor: template.primaryColor,
      secondaryColor: template.secondaryColor,
      accentColor: template.accentColor,
      headerStyle: template.headerStyle,
      bgPattern: template.bgPattern,
      borderStyle: template.borderStyle,
      badgeText: template.badgeText,
    }));
  };

  const handleSelectCertificateTemplate = (template: CertificateTemplate) => {
    setIsSaved(false);
    setCertificateData((prev) => ({
      ...prev,
      selectedTemplateId: template.id,
      layoutType: template.layoutType,
      title: template.title,
      primaryColor: template.primaryColor,
      secondaryColor: template.secondaryColor,
      accentColor: template.accentColor,
      backgroundColor: template.backgroundColor,
      borderStyle: template.borderStyle,
      sealType: template.sealType,
      fontPairing: template.fontPairing,
      description: template.description || prev.description,
    }));
  };

  const handleApplySummary = (summaryText: string) => {
    setCvData((prev) => ({
      ...prev,
      summary: summaryText,
    }));
  };

  const handleAddBulletPoint = (bulletText: string) => {
    setCvData((prev) => {
      if (prev.experiences.length === 0) return prev;
      const updated = [...prev.experiences];
      updated[0] = {
        ...updated[0],
        bullets: [...updated[0].bullets, bulletText],
      };
      return {
        ...prev,
        experiences: updated,
      };
    });
  };

  const handleAddSkills = (skillsToAdd: string[]) => {
    setCvData((prev) => {
      if (prev.skillCategories.length === 0) {
        return {
          ...prev,
          skillCategories: [
            {
              id: `sc-${Date.now()}`,
              categoryName: 'Core Competencies',
              skills: skillsToAdd,
            }
          ],
        };
      }
      const updatedCategories = [...prev.skillCategories];
      const merged = Array.from(new Set([...updatedCategories[0].skills, ...skillsToAdd]));
      updatedCategories[0] = {
        ...updatedCategories[0],
        skills: merged,
      };
      return {
        ...prev,
        skillCategories: updatedCategories,
      };
    });
  };

  // Sync Verified Badges to CV Certifications
  const handleSyncBadgesToCV = () => {
    const verifiedBadges = skillBadges.filter((b) => b.showOnCV);
    const newCerts = verifiedBadges.map((b) => ({
      id: `cert-sync-${b.id}`,
      name: b.title,
      issuer: b.provider,
      issueDate: b.issueDate,
      credentialId: b.credentialId,
      url: b.verificationUrl,
    }));

    setCvData((prev) => ({
      ...prev,
      certifications: [
        ...prev.certifications.filter((c) => !c.id.startsWith('cert-sync-')),
        ...newCerts,
      ],
    }));
  };

  const handlePrintCurrent = () => {
    if (activeTab === 'cv-builder') {
      triggerPrint(`${cvData.profile.fullName || 'Resume'}_CV`, 'portrait');
    } else if (activeTab === 'id-creator') {
      triggerPrint(`${studentIdData.studentName || 'Student'}_ID_Card`, studentIdData.layout === 'vertical' ? 'portrait' : 'landscape');
    } else if (activeTab === 'cover-letter') {
      triggerPrint(`${coverData.senderName || 'Cover'}_Cover_Letter`, 'portrait');
    } else if (activeTab === 'certificate-maker') {
      triggerPrint(`${certificateData.recipientName || 'Certificate'}_Certificate`, 'landscape');
    } else {
      window.print();
    }
  };

  const handleDownloadCurrentPDF = async () => {
    // On mobile the preview column is hidden in editor view; capturing a
    // display:none node yields a blank PDF. Reveal it before capturing.
    if ((activeTab === 'cv-builder' || activeTab === 'id-creator') && mobileViewMode === 'editor' && window.innerWidth < 1024) {
      setMobileViewMode('preview');
      await new Promise((r) => setTimeout(r, 350));
    }
    const { downloadElementAsPDF } = await import('./utils/exportUtils');
    if (activeTab === 'cover-letter') {
      const el = document.getElementById('cover-letter-node');
      if (el) {
        const ok = await downloadElementAsPDF(el, `${coverData.senderName || 'Cover'}_Cover_Letter`, { orientation: 'portrait', format: 'a4', pixelRatio: 2.5 });
        showToast(ok ? (lang === 'bn' ? 'PDF ডাউনলোড হয়েছে ✓' : 'PDF downloaded ✓') : (lang === 'bn' ? 'PDF তৈরি হয়নি — আবার চেষ্টা করুন' : 'PDF failed — please try again'));
        return;
      }
    }
    if (activeTab === 'certificate-maker') {
      const el = document.getElementById('certificate-print-node');
      if (el) {
        const ok = await downloadElementAsPDF(el, `${certificateData.recipientName || 'Certificate'}_Certificate`, {
          orientation: 'landscape',
          format: 'a4',
          pixelRatio: 2.5,
        });
        showToast(ok ? (lang === 'bn' ? 'PDF ডাউনলোড হয়েছে ✓' : 'PDF downloaded ✓') : (lang === 'bn' ? 'PDF তৈরি হয়নি — আবার চেষ্টা করুন' : 'PDF failed — please try again'));
        return;
      }
    } else if (activeTab === 'id-creator') {
      const el = document.getElementById('idcard-print-stage');
      if (el) {
        const ok = await downloadElementAsPDF(el, `${studentIdData.studentName || 'Student'}_ID_Card`, {
          orientation: studentIdData.layout === 'vertical' ? 'portrait' : 'landscape',
          format: 'cr80',
          pixelRatio: 3,
        });
        showToast(ok ? (lang === 'bn' ? 'PDF ডাউনলোড হয়েছে ✓' : 'PDF downloaded ✓') : (lang === 'bn' ? 'PDF তৈরি হয়নি — আবার চেষ্টা করুন' : 'PDF failed — please try again'));
        return;
      }
    } else if (activeTab === 'cv-builder') {
      const el = document.getElementById('cv-document-node');
      if (el) {
        const ok = await downloadElementAsPDF(el, `${cvData.profile.fullName || 'Resume'}_CV`, {
          orientation: 'portrait',
          format: 'a4',
          pixelRatio: 2.5,
        });
        showToast(ok
          ? (lang === 'bn' ? 'PDF ডাউনলোড হয়েছে ✓' : 'PDF downloaded ✓')
          : (lang === 'bn' ? 'PDF তৈরি হয়নি — প্রিভিউ থেকে আবার চেষ্টা করুন' : 'PDF failed — try again from the preview'));
        return;
      }
    }

    // Fallback to print
    handlePrintCurrent();
  };

  return (
    <div className="rg-app-bg min-h-screen flex flex-col text-slate-900 dark:text-slate-100 font-sans overflow-x-clip">
      <a href="#workspace" onClick={(e) => { e.preventDefault(); document.getElementById('workspace')?.focus(); document.getElementById('workspace')?.scrollIntoView(); }} className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-indigo-600 focus:text-white text-sm font-semibold">
        {lang === 'bn' ? 'মূল অংশে যান' : 'Skip to workspace'}
      </a>
      
      {/* Top Main Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        onTabChange={navigate}
        lang={lang}
        onToggleLanguage={handleToggleLanguage}
        onOpenDisclaimer={() => setIsDisclaimerOpen(true)}
        onExport={handleDownloadCurrentPDF}
        onDownloadPDF={handleDownloadCurrentPDF}
        onPrint={handlePrintCurrent}
        isSaved={isSaved}
        lastSavedAt={lastSavedAt}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      {activeTab === 'dashboard' && (showHero ? (
        <HeroWelcome lang={lang} onDismiss={dismissHero} onStart={startFromHero} onBrowseTemplates={() => { navigate('cv-builder'); setIsTemplateModalOpen(true); }} />
      ) : (
        <div className="no-print flex justify-end px-3 py-1.5">
          <button onClick={() => setShowHero(true)} className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-indigo-500 transition py-1">
            <CircleHelp className="w-3.5 h-3.5" />{lang === 'bn' ? 'কীভাবে কাজ করে' : 'How it works'}
          </button>
        </div>
      ))}

      {/* Main Workspace Stage */}
      <main id="workspace" tabIndex={-1} className="flex-1 min-h-0 flex flex-col overflow-hidden relative scroll-mt-2 outline-none">
        <h1 ref={pageHeadingRef} tabIndex={-1} className="sr-only outline-none">{PAGE_TITLES[activeTab][lang]}</h1>
        
        {/* Mobile View Toggle (Editor vs Preview) for CV and ID Maker */}
        {(activeTab === 'cv-builder' || activeTab === 'id-creator') && (
          <div className="lg:hidden no-print flex items-center justify-center p-2.5">
            <div className="rg-segmented flex text-xs font-bold">
              <button
                onClick={() => setMobileViewMode('editor')} aria-pressed={mobileViewMode === 'editor'}
                className={`rg-tab flex items-center gap-1.5 px-4 py-2 min-h-[40px] ${
                  mobileViewMode === 'editor' ? 'rg-tab-active' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'ফর্ম এডিটর' : 'Form Editor'}</span>
              </button>
              <button
                onClick={() => setMobileViewMode('preview')} aria-pressed={mobileViewMode === 'preview'}
                className={`rg-tab flex items-center gap-1.5 px-4 py-2 min-h-[40px] ${
                  mobileViewMode === 'preview' ? 'rg-tab-active' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'লাইভ প্রিভিউ' : 'Live Preview'}</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <Dashboard lang={lang}
            cvDocs={cvLibrary.documents} activeCvId={cvLibrary.activeId}
            coverDocs={coverLibrary.documents} activeCoverId={coverLibrary.activeId}
            onOpenCV={switchCV} onNewCV={newCV}
            onDuplicateCV={(id) => setCvLibrary((lib) => ({ ...lib, documents: duplicateDocument(lib.documents, id, 'cv') }))}
            onDeleteCV={(id) => setCvLibrary((lib) => ({ ...lib, documents: removeDocument(lib.documents, id) }))}
            onRenameCV={(id, name) => setCvLibrary((lib) => ({ ...lib, documents: renameDocument(lib.documents, id, name) }))}
            onOpenCover={switchCover} onNewCover={newCover}
            onDuplicateCover={(id) => setCoverLibrary((lib) => ({ ...lib, documents: duplicateDocument(lib.documents, id, 'cover') }))}
            onDeleteCover={(id) => setCoverLibrary((lib) => ({ ...lib, documents: removeDocument(lib.documents, id) }))}
            onRenameCover={(id, name) => setCoverLibrary((lib) => ({ ...lib, documents: renameDocument(lib.documents, id, name) }))}
            onExportBackup={exportBackup} onImportFile={importBackup}
            onGoTab={navigate} />
        )}

        {activeTab === 'cover-letter' && (<Suspense fallback={<TabSkeleton />}>
          <CoverLetterBuilder data={coverData} lang={lang} onChange={setCoverData} showToast={showToast}
            onSyncFromCV={() => setCoverData((prev) => ({ ...prev, senderName: cvData.profile.fullName, senderTitle: cvData.profile.jobTitle, email: cvData.profile.email, phone: cvData.profile.phone, location: cvData.profile.location, primaryColor: cvData.primaryColor }))} />
        </Suspense>)}

        {/* 1. CV BUILDER TAB */}
        {activeTab === 'cv-builder' && (
          <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden">
            {/* Editor Column */}
            <div className={`flex-1 overflow-y-auto ${mobileViewMode === 'preview' ? 'hidden lg:block' : 'block'}`}>
              <div className="no-print flex flex-wrap items-center gap-2 px-4 pt-4">
                <button onClick={undoCV} disabled={historyRef.current.past.length === 0} aria-label={lang === 'bn' ? 'আগের অবস্থা' : 'Undo'} className="rg-icon-btn px-3 py-2 min-h-[40px] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40"><Undo2 className="w-4 h-4" />{lang === 'bn' ? 'আগে' : 'Undo'}</button>
                <button onClick={redoCV} disabled={historyRef.current.future.length === 0} aria-label={lang === 'bn' ? 'পরের অবস্থা' : 'Redo'} className="rg-icon-btn px-3 py-2 min-h-[40px] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40"><Redo2 className="w-4 h-4" />{lang === 'bn' ? 'পরে' : 'Redo'}</button>
              </div>
              <CVWizard
                data={cvData}
                onChange={handleCvChange}
                onOpenCrop={(imgSrc) => {
                  setImageCropData({
                    imageSrc: imgSrc,
                    onSave: (cropped) => {
                      setCvData((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, photoUrl: cropped },
                      }));
                    },
                  });
                }}
                onOpenSuggestions={() => setIsSuggestionsModalOpen(true)}
                onOpenTemplates={() => setIsTemplateModalOpen(true)}
                onShowPreview={() => setMobileViewMode('preview')}
                showToast={showToast}
                lang={lang}
                advancedExtra={(
                  <div className="no-print flex flex-wrap items-center gap-2 px-4 pt-4">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">{lang === 'bn' ? 'সেকশনের ক্রম:' : 'Section order:'}</span>
                {(cvData.activeSectionsOrder || []).map((sec, i) => (
                  <span key={sec} className="rg-chip inline-flex items-center gap-0.5 px-2 py-1 text-[11px] font-bold capitalize">
                    {sec}
                    <button onClick={() => moveSection(i, -1)} disabled={i === 0} aria-label={`${sec} ${lang === 'bn' ? 'উপরে' : 'move up'}`} className="p-1 disabled:opacity-30"><ArrowUp className="w-3 h-3" /></button>
                    <button onClick={() => moveSection(i, 1)} disabled={i === (cvData.activeSectionsOrder.length - 1)} aria-label={`${sec} ${lang === 'bn' ? 'নিচে' : 'move down'}`} className="p-1 disabled:opacity-30"><ArrowDown className="w-3 h-3" /></button>
                  </span>
                ))}
                  </div>
                )}
              />
            </div>

            {/* Live Preview Column */}
            <div className={`flex-1 h-full overflow-hidden ${mobileViewMode === 'editor' ? 'hidden lg:block' : 'block'}`}>
              <CVPreview
                data={cvData}
                onChange={handleCvChange}
                onOpenTemplates={() => setIsTemplateModalOpen(true)}
                lang={lang}
              />
            </div>
          </div>
        )}

        {/* 2. STUDENT ID CARD GENERATOR TAB */}
        {activeTab === 'id-creator' && (<Suspense fallback={<TabSkeleton />}>
          <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden">
            {/* Editor Column */}
            <div className={`flex-1 overflow-y-auto ${mobileViewMode === 'preview' ? 'hidden lg:block' : 'block'}`}>
              <IDCardEditor
                data={studentIdData}
                onChange={(updated) => {
                  setIsSaved(false);
                  setStudentIdData(updated);
                }}
                onOpenCrop={(imgSrc) => {
                  setImageCropData({
                    imageSrc: imgSrc,
                    onSave: (cropped) => {
                      setStudentIdData((prev) => ({ ...prev, studentPhotoUrl: cropped }));
                    },
                  });
                }}
                onOpenSignature={() => {
                  setSignatureModal({
                    onSave: (sig) => {
                      setStudentIdData((prev) => ({ ...prev, signatureUrl: sig }));
                    },
                  });
                }}
                onOpenTemplates={() => setIsIdCardTemplateModalOpen(true)}
                lang={lang}
              />
            </div>

            {/* Preview Column */}
            <div className={`flex-1 h-full overflow-hidden ${mobileViewMode === 'editor' ? 'hidden lg:block' : 'block'}`}>
              <IDCardPreview
                data={studentIdData}
                onOpenTemplates={() => setIsIdCardTemplateModalOpen(true)}
                lang={lang}
              />
            </div>
          </div>
        </Suspense>)}

        {/* 3. SKILL BADGES MANAGER TAB */}
        {activeTab === 'skill-badges' && (<Suspense fallback={<TabSkeleton />}>
          <SkillBadgesManager
            badges={skillBadges}
            onChange={(updated) => {
              setIsSaved(false);
              setSkillBadges(updated);
            }}
            onSyncWithCV={handleSyncBadgesToCV}
            lang={lang}
          />
        </Suspense>)}

        {/* 4. CERTIFICATE MAKER TAB */}
        {activeTab === 'certificate-maker' && (<Suspense fallback={<TabSkeleton />}>
          <CertificateMaker
            data={certificateData}
            onChange={(updated) => {
              setIsSaved(false);
              setCertificateData(updated);
            }}
            onOpenSignature={(signerKey) => {
              setSignatureModal({
                onSave: (sig) => {
                  setCertificateData((prev) => ({
                    ...prev,
                    [signerKey === 'sign1' ? 'signatory1Signature' : 'signatory2Signature']: sig,
                  }));
                },
              });
            }}
            onOpenTemplates={() => setIsCertificateTemplateModalOpen(true)}
            lang={lang}
          />
        </Suspense>)}
      </main>

      {/* Global Modals */}
      <Suspense fallback={null}>

      {/* 1. Legal Disclaimer & Privacy Modal */}
      <DisclaimerModal
        isOpen={isDisclaimerOpen}
        onClose={() => setIsDisclaimerOpen(false)}
        lang={lang}
      />

      {/* 2. CV Template Library Modal */}
      <CVTemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        selectedTemplateId={cvData.selectedTemplateId}
        onSelectTemplate={handleSelectTemplate}
        lang={lang}
        currentCvData={cvData}
      />

      {/* 3. ID Card Template Library Modal */}
      <IDCardTemplateModal
        isOpen={isIdCardTemplateModalOpen}
        onClose={() => setIsIdCardTemplateModalOpen(false)}
        selectedTemplateId={studentIdData.selectedTemplateId}
        onSelectTemplate={handleSelectIdCardTemplate}
        currentData={studentIdData}
        lang={lang}
      />

      {/* 4. Certificate Template Library Modal */}
      <CertificateTemplateModal
        isOpen={isCertificateTemplateModalOpen}
        onClose={() => setIsCertificateTemplateModalOpen(false)}
        selectedTemplateId={certificateData.selectedTemplateId}
        onSelectTemplate={handleSelectCertificateTemplate}
        currentData={certificateData}
        lang={lang}
      />

      {/* 5. Role-Based AI Suggestions Modal */}
      <CVSuggestionsModal
        isOpen={isSuggestionsModalOpen}
        onClose={() => setIsSuggestionsModalOpen(false)}
        onApplySummary={handleApplySummary}
        onAddBulletPoint={handleAddBulletPoint}
        onAddSkills={handleAddSkills}
        lang={lang}
      />

      {/* 6. Client-Side Image Cropper Modal */}
      {imageCropData && (
        <ImageCropperModal
          isOpen={true}
          imageSrc={imageCropData.imageSrc}
          onClose={() => setImageCropData(null)}
          onCropComplete={(croppedUrl) => {
            imageCropData.onSave(croppedUrl);
            setImageCropData(null);
          }}
          lang={lang}
        />
      )}

      {/* 7. Draw / Upload Signature Canvas Modal */}
      {signatureModal && (
        <SignatureCanvas
          isOpen={true}
          onClose={() => setSignatureModal(null)}
          onSave={(sigUrl) => {
            signatureModal.onSave(sigUrl);
            setSignatureModal(null);
          }}
          lang={lang}
        />
      )}
      </Suspense>

      {toast && (
        <div role="status" aria-live="polite" className="rg-toast no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 rounded-full bg-slate-950/90 dark:bg-white text-white dark:text-slate-900 text-sm font-bold shadow-2xl backdrop-blur border border-white/20 max-w-[92vw] text-center">
          {toast}
        </div>
      )}

    </div>
  );
}
