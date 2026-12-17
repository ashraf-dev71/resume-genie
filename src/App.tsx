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
  INITIAL_SKILL_BADGES,
  INITIAL_CERTIFICATE_DATA
} from './data/initialData';
import {
  saveToLocalStorage,
  safeGetItem,
  safeSetItem,
  safeRemoveItem,
  triggerPrint
} from './utils/helpers';
import { Edit3, Eye, CircleHelp, Undo2, Redo2, ArrowUp, ArrowDown } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import {
  loadCVLibrary, loadCoverLibrary, blankCVData, defaultCoverLetter, duplicateDocument,
  removeDocument, renameDocument, serializeBackup, parseImport, downloadTextFile, uid,
  sanitizeStudentIDData, sanitizeCertificateData, sanitizeSkillBadges,
  CV_LIBRARY_KEY, COVER_LIBRARY_KEY, LEGACY_CV_KEY,
  type CVLibrary, type CoverLibrary, type CoverLetterData, type CVDocument, type CoverDocument,
} from './lib/documents';
import { HeroWelcome } from './components/HeroWelcome';
import { parseRoute, isKnownRoute, routeForTab, pageTitle, PAGE_TITLES } from './lib/router';
import { applyTemplate } from './data/templates';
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

const ID_STORAGE_KEY = 'resumegenie_id_data_v1';
const BADGES_STORAGE_KEY = 'resumegenie_badges_data_v1';
const CERT_STORAGE_KEY = 'resumegenie_cert_data_v1';
const LANG_STORAGE_KEY = 'resumegenie_lang_v2';
const THEME_STORAGE_KEY = 'resumegenie_theme_v2';
const HERO_STORAGE_KEY = 'resumegenie_hero_dismissed_v1';

/** Every localStorage touch in App goes through the safe wrappers. */
const safeStorage = { getItem: (key: string) => safeGetItem(key) };

function parseStored(key: string): { present: boolean; value: unknown } {
  const raw = safeGetItem(key);
  if (raw === null) return { present: false, value: undefined };
  try { return { present: true, value: JSON.parse(raw) }; }
  catch { return { present: true, value: undefined }; }
}
const loadIdData = (): StudentIDData => {
  const { present, value } = parseStored(ID_STORAGE_KEY);
  return present ? sanitizeStudentIDData(value ?? {}) : sanitizeStudentIDData(undefined);
};
const loadCertData = (): CertificateData => {
  const { present, value } = parseStored(CERT_STORAGE_KEY);
  return present ? sanitizeCertificateData(value ?? {}) : sanitizeCertificateData(undefined);
};
const loadBadges = (): SkillBadge[] => {
  const { present, value } = parseStored(BADGES_STORAGE_KEY);
  if (!present) return structuredClone(INITIAL_SKILL_BADGES);
  // Present but corrupt / [null] -> filtered list (possibly empty), never sample badges.
  return sanitizeSkillBadges(value);
};

export default function App() {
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
    const saved = safeGetItem(LANG_STORAGE_KEY);
    if (saved === 'bn' || saved === 'en') return saved;
    return navigator.language?.toLowerCase().startsWith('bn') ? 'bn' : 'en';
  });
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = safeGetItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  // Theme/language are persisted ONLY on explicit toggle (below), never on
  // mount — a first visit must not freeze the system/browser preference.
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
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
  const [saveFailed, setSaveFailed] = useState<boolean>(false);
  const [showHero, setShowHero] = useState<boolean>(() => safeGetItem(HERO_STORAGE_KEY) !== '1');
  const dismissHero = () => { setShowHero(false); safeSetItem(HERO_STORAGE_KEY, '1'); };
  const startFromHero = (tab: AppTab) => { navigate(tab); };

  // Core data. Each library is loaded ONCE and the editor state derives
  // from that same load (loading twice minted different migration ids,
  // orphaning the editor from the library's activeId).
  const [cvLibrary, setCvLibrary] = useState<CVLibrary>(() => loadCVLibrary(safeStorage));
  const [cvData, setCvData] = useState<CVData>(() =>
    (cvLibrary.documents.find((d) => d.id === cvLibrary.activeId) || cvLibrary.documents[0]).data);
  const [coverLibrary, setCoverLibrary] = useState<CoverLibrary>(() => loadCoverLibrary(safeStorage));
  const [coverData, setCoverData] = useState<CoverLetterData>(() =>
    (coverLibrary.documents.find((d) => d.id === coverLibrary.activeId) || coverLibrary.documents[0]).data);
  // Undo/redo history for CV edits (coalesced while typing)
  const historyRef = useRef<{ past: CVData[]; future: CVData[]; lastPush: number }>({ past: [], future: [], lastPush: 0 });
  const [, setHistoryTick] = useState(0);
  const resetHistory = useCallback(() => {
    historyRef.current = { past: [], future: [], lastPush: 0 };
    setHistoryTick((n) => n + 1);
  }, []);
  const [studentIdData, setStudentIdData] = useState<StudentIDData>(loadIdData);
  const [skillBadges, setSkillBadges] = useState<SkillBadge[]>(loadBadges);
  const [certificateData, setCertificateData] = useState<CertificateData>(loadCertData);

  // Modal states
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState<boolean>(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState<boolean>(false);
  const [isIdCardTemplateModalOpen, setIsIdCardTemplateModalOpen] = useState<boolean>(false);
  const [isCertificateTemplateModalOpen, setIsCertificateTemplateModalOpen] = useState<boolean>(false);
  const [isSuggestionsModalOpen, setIsSuggestionsModalOpen] = useState<boolean>(false);
  const [imageCropData, setImageCropData] = useState<{
    imageSrc: string;
    shape: 'circle' | 'rounded' | 'square';
    onSave: (cropped: string, shape?: 'circle' | 'rounded' | 'square') => void;
  } | null>(null);
  const [signatureModal, setSignatureModal] = useState<{
    onSave: (sig: string) => void;
  } | null>(null);
  // Hero "browse templates" navigates AND opens the template modal; the
  // close-modals-on-route-change effect must not immediately close it.
  const keepTemplateModalRef = useRef(false);
  const prevTabRef = useRef(activeTab);
  useEffect(() => {
    if (prevTabRef.current === activeTab) return;
    prevTabRef.current = activeTab;
    setIsDisclaimerOpen(false);
    setIsIdCardTemplateModalOpen(false);
    setIsCertificateTemplateModalOpen(false);
    setIsSuggestionsModalOpen(false);
    setImageCropData(null);
    setSignatureModal(null);
    if (keepTemplateModalRef.current) keepTemplateModalRef.current = false;
    else setIsTemplateModalOpen(false);
  }, [activeTab]);

  /* ---------- persistence ----------
   * Libraries are the source of truth and persist on ANY change (rename /
   * duplicate / delete / switch / new / import / editor sync) via the
   * effects below — no save calls hidden inside state updaters.
   * The first run of each persist effect is skipped so mounting alone
   * never writes storage or bumps updatedAt. `lastPersistedRef` records
   * the exact string last written/adopted per key, so adopting another
   * tab's value never echoes back as a new write.
   */
  const lastPersistedRef = useRef<Record<string, string>>({});
  const firstPersistRef = useRef<Set<string>>(new Set());
  const failedKeysRef = useRef<Set<string>>(new Set());
  const lastEditRef = useRef<Record<string, number>>({});
  const langRef = useRef(lang);
  useEffect(() => { langRef.current = lang; }, [lang]);

  const recordSave = useCallback((key: string, ok: boolean) => {
    const failed = failedKeysRef.current;
    if (ok) {
      failed.delete(key);
      setLastSavedAt(new Date());
    } else if (!failed.has(key)) {
      failed.add(key);
      showToast(langRef.current === 'bn'
        ? 'সেভ হয়নি — ব্রাউজারের জায়গা শেষ হতে পারে। ব্যাকআপ ডাউনলোড করে কিছু জায়গা খালি করুন।'
        : 'Save failed — browser storage may be full. Download a backup and free up space.');
    }
    setSaveFailed(failed.size > 0);
    setIsSaved(failed.size === 0);
  }, [showToast]);

  const persistKey = useCallback((key: string, value: unknown): boolean => {
    let text: string;
    try { text = JSON.stringify(value); } catch { return false; }
    if (lastPersistedRef.current[key] === text) return true; // already stored verbatim
    const ok = safeSetItem(key, text);
    if (ok) lastPersistedRef.current[key] = text;
    return ok;
  }, []);

  /** Persist-on-change effect body with mount-skip. Returns via recordSave. */
  const persistEffect = useCallback((key: string, value: unknown, onFail?: () => void) => {
    if (!firstPersistRef.current.has(key)) {
      firstPersistRef.current.add(key);
      try { lastPersistedRef.current[key] = JSON.stringify(value); } catch { /* ignore */ }
      return;
    }
    const ok = persistKey(key, value);
    if (!ok && onFail) onFail();
    recordSave(key, ok);
  }, [persistKey, recordSave]);

  useEffect(() => {
    persistEffect(CV_LIBRARY_KEY, cvLibrary, () => {
      // Emergency fallback: the single active CV is far smaller than the
      // library and may still fit; it is read back only if v2 is lost.
      const active = cvLibrary.documents.find((d) => d.id === cvLibrary.activeId);
      if (active) saveToLocalStorage(LEGACY_CV_KEY, active.data);
    });
    // v2 saved (or was already stored): drop the stale legacy duplicate.
    if (lastPersistedRef.current[CV_LIBRARY_KEY] !== undefined
      && !failedKeysRef.current.has(CV_LIBRARY_KEY)
      && firstPersistRef.current.has(CV_LIBRARY_KEY)
      && safeGetItem(CV_LIBRARY_KEY) !== null) {
      safeRemoveItem(LEGACY_CV_KEY);
    }
  }, [cvLibrary, persistEffect]);
  useEffect(() => { persistEffect(COVER_LIBRARY_KEY, coverLibrary); }, [coverLibrary, persistEffect]);
  useEffect(() => { persistEffect(ID_STORAGE_KEY, studentIdData); }, [studentIdData, persistEffect]);
  useEffect(() => { persistEffect(BADGES_STORAGE_KEY, skillBadges); }, [skillBadges, persistEffect]);
  useEffect(() => { persistEffect(CERT_STORAGE_KEY, certificateData); }, [certificateData, persistEffect]);

  // Editor -> library sync. Reference equality means "editor already shows
  // the stored document" (mount / switch / delete-active / import / remote
  // adopt), so only genuine edits update the document and bump updatedAt.
  useEffect(() => {
    const active = cvLibrary.documents.find((d) => d.id === cvLibrary.activeId);
    if (!active || active.data === cvData) return;
    setCvLibrary({
      ...cvLibrary,
      documents: cvLibrary.documents.map((d) =>
        d.id === cvLibrary.activeId ? { ...d, data: cvData, updatedAt: Date.now() } : d),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cvData]);
  useEffect(() => {
    const active = coverLibrary.documents.find((d) => d.id === coverLibrary.activeId);
    if (!active || active.data === coverData) return;
    setCoverLibrary({
      ...coverLibrary,
      documents: coverLibrary.documents.map((d) =>
        d.id === coverLibrary.activeId ? { ...d, data: coverData, updatedAt: Date.now() } : d),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coverData]);

  /* ---------- multi-tab sync ----------
   * Another tab writing a library key: adopt its documents, but never
   * clobber typing here. If this tab edited the active document in the
   * last 2s or has unsynced divergence, the local active document is
   * merged into the remote list (and written back); otherwise the
   * remote version is adopted, keeping this tab's open document if it
   * still exists. ID/cert/badges adopt unless edited here in the last
   * 2s (then local wins and the next local edit overwrites). Language
   * and theme adopt silently without re-persisting.
   */
  const stateRef = useRef({ cvLibrary, cvData, coverLibrary, coverData });
  useEffect(() => { stateRef.current = { cvLibrary, cvData, coverLibrary, coverData }; });
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.key) return;
      const bn = langRef.current === 'bn';
      if (e.newValue === null) {
        if ([CV_LIBRARY_KEY, COVER_LIBRARY_KEY, ID_STORAGE_KEY, CERT_STORAGE_KEY, BADGES_STORAGE_KEY].includes(e.key)) {
          showToast(bn
            ? 'অন্য ট্যাবে সেভ করা তথ্য রিসেট হয়েছে — পেজ রিলোড করুন।'
            : 'Saved data was reset in another tab — please reload the page.');
        }
        return;
      }
      if (lastPersistedRef.current[e.key] === e.newValue) return; // our own echo
      const recent = (k: string) => Date.now() - (lastEditRef.current[k] || 0) < 2000;
      if (e.key === CV_LIBRARY_KEY) {
        const remote = loadCVLibrary({ getItem: () => e.newValue });
        const local = stateRef.current;
        const localActive = local.cvLibrary.documents.find((d) => d.id === local.cvLibrary.activeId);
        const diverged = !!localActive && localActive.data !== local.cvData;
        if (localActive && (diverged || recent('cv'))) {
          const merged = remote.documents.some((d) => d.id === localActive.id)
            ? remote.documents.map((d) => (d.id === localActive.id ? { ...localActive, data: local.cvData } : d))
            : [...remote.documents, { ...localActive, data: local.cvData }];
          setCvLibrary({ activeId: localActive.id, documents: merged });
          showToast(bn ? 'অন্য ট্যাবের পরিবর্তন মিলিয়ে নেওয়া হয়েছে — আপনার এডিট রাখা হয়েছে।' : 'Merged changes from another tab — your edits were kept.');
        } else {
          const keepId = remote.documents.some((d) => d.id === local.cvLibrary.activeId)
            ? local.cvLibrary.activeId : remote.activeId;
          const adopted: CVLibrary = { activeId: keepId, documents: remote.documents };
          try { lastPersistedRef.current[CV_LIBRARY_KEY] = JSON.stringify(adopted); } catch { /* ignore */ }
          setCvLibrary(adopted);
          const doc = adopted.documents.find((d) => d.id === keepId);
          if (doc && doc.data !== local.cvData) { setCvData(doc.data); resetHistory(); }
          showToast(bn ? 'অন্য ট্যাব থেকে আপডেট হয়েছে।' : 'Updated from another tab.');
        }
      } else if (e.key === COVER_LIBRARY_KEY) {
        const remote = loadCoverLibrary({ getItem: () => e.newValue });
        const local = stateRef.current;
        const localActive = local.coverLibrary.documents.find((d) => d.id === local.coverLibrary.activeId);
        const diverged = !!localActive && localActive.data !== local.coverData;
        if (localActive && (diverged || recent('cover'))) {
          const merged = remote.documents.some((d) => d.id === localActive.id)
            ? remote.documents.map((d) => (d.id === localActive.id ? { ...localActive, data: local.coverData } : d))
            : [...remote.documents, { ...localActive, data: local.coverData }];
          setCoverLibrary({ activeId: localActive.id, documents: merged });
          showToast(bn ? 'অন্য ট্যাবের পরিবর্তন মিলিয়ে নেওয়া হয়েছে — আপনার এডিট রাখা হয়েছে।' : 'Merged changes from another tab — your edits were kept.');
        } else {
          const keepId = remote.documents.some((d) => d.id === local.coverLibrary.activeId)
            ? local.coverLibrary.activeId : remote.activeId;
          const adopted: CoverLibrary = { activeId: keepId, documents: remote.documents };
          try { lastPersistedRef.current[COVER_LIBRARY_KEY] = JSON.stringify(adopted); } catch { /* ignore */ }
          setCoverLibrary(adopted);
          const doc = adopted.documents.find((d) => d.id === keepId);
          if (doc && doc.data !== local.coverData) setCoverData(doc.data);
          showToast(bn ? 'অন্য ট্যাব থেকে আপডেট হয়েছে।' : 'Updated from another tab.');
        }
      } else if (e.key === ID_STORAGE_KEY || e.key === CERT_STORAGE_KEY || e.key === BADGES_STORAGE_KEY) {
        const editKey = e.key === ID_STORAGE_KEY ? 'id' : e.key === CERT_STORAGE_KEY ? 'cert' : 'badges';
        if (recent(editKey)) {
          showToast(bn ? 'অন্য ট্যাবেও এডিট হয়েছে — এই ট্যাবের এডিট রাখা হয়েছে।' : 'Also edited in another tab — keeping this tab\'s edits.');
          return;
        }
        let value: unknown;
        try { value = JSON.parse(e.newValue); } catch { return; }
        if (e.key === ID_STORAGE_KEY) {
          const next = sanitizeStudentIDData(value ?? {});
          try { lastPersistedRef.current[e.key] = JSON.stringify(next); } catch { /* ignore */ }
          setStudentIdData(next);
        } else if (e.key === CERT_STORAGE_KEY) {
          const next = sanitizeCertificateData(value ?? {});
          try { lastPersistedRef.current[e.key] = JSON.stringify(next); } catch { /* ignore */ }
          setCertificateData(next);
        } else {
          const next = sanitizeSkillBadges(value);
          try { lastPersistedRef.current[e.key] = JSON.stringify(next); } catch { /* ignore */ }
          setSkillBadges(next);
        }
      } else if (e.key === LANG_STORAGE_KEY) {
        if (e.newValue === 'bn' || e.newValue === 'en') setLang(e.newValue);
      } else if (e.key === THEME_STORAGE_KEY) {
        if (e.newValue === 'dark' || e.newValue === 'light') setTheme(e.newValue);
      } else if (e.key === HERO_STORAGE_KEY) {
        setShowHero(e.newValue !== '1');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [showToast, resetHistory]);

  const handleToggleLanguage = () => {
    const next: Language = lang === 'en' ? 'bn' : 'en';
    setLang(next);
    safeSetItem(LANG_STORAGE_KEY, next);
  };
  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    safeSetItem(THEME_STORAGE_KEY, next);
  };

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

  /* ---------- CV editing + history ----------
   * Every CV mutation routes through commitCv so undo/redo covers
   * template select, suggestions, badge sync, photo crop and language
   * toggle too — not just typing. Typing coalesces (800ms); discrete
   * actions force a history entry. Any new edit clears the redo stack,
   * and undo/redo/import/switch reset lastPush so the next edit always
   * records the state it replaced.
   */
  const commitCv = useCallback((next: CVData, force = false) => {
    setIsSaved(false);
    lastEditRef.current.cv = Date.now();
    const h = historyRef.current;
    h.future = [];
    if (force || Date.now() - h.lastPush > 800) {
      h.past = [...h.past.slice(-49), stateRef.current.cvData];
      h.lastPush = Date.now();
    }
    setHistoryTick((n) => n + 1);
    setCvData(next);
  }, []);
  const handleCvChange = (updated: CVData) => commitCv(updated);
  const undoCV = () => {
    const h = historyRef.current;
    const prev = h.past[h.past.length - 1];
    if (!prev) return;
    h.past = h.past.slice(0, -1);
    h.future = [cvData, ...h.future];
    h.lastPush = 0;
    setIsSaved(false);
    lastEditRef.current.cv = Date.now();
    setCvData(prev);
    setHistoryTick((n) => n + 1);
  };
  const redoCV = () => {
    const h = historyRef.current;
    const next = h.future[0];
    if (!next) return;
    h.future = h.future.slice(1);
    h.past = [...h.past.slice(-49), cvData];
    h.lastPush = 0;
    setIsSaved(false);
    lastEditRef.current.cv = Date.now();
    setCvData(next);
    setHistoryTick((n) => n + 1);
  };

  const handleCoverChange = (updated: CoverLetterData) => {
    setIsSaved(false);
    lastEditRef.current.cover = Date.now();
    setCoverData(updated);
  };

  /* ---------- document CRUD (persisted by the library effects) ---------- */
  const switchCV = (id: string) => {
    const doc = cvLibrary.documents.find((d) => d.id === id);
    if (!doc) return;
    resetHistory();
    setCvLibrary({ ...cvLibrary, activeId: id });
    setCvData(doc.data);
    navigate('cv-builder');
  };
  const newCV = () => {
    const doc = { id: uid('cv'), name: lang === 'bn' ? 'নতুন সিভি' : 'Untitled CV', updatedAt: Date.now(), data: blankCVData() };
    resetHistory();
    setCvLibrary({ activeId: doc.id, documents: [...cvLibrary.documents, doc] });
    setCvData(doc.data);
    navigate('cv-builder');
  };
  const deleteCV = (id: string) => {
    const documents = removeDocument<CVDocument>(cvLibrary.documents, id);
    if (documents === cvLibrary.documents) return;
    if (id === cvLibrary.activeId) {
      // Never orphan the editor on a deleted document: open the first
      // remaining one and drop undo history from the deleted CV.
      const next = documents[0];
      resetHistory();
      setCvLibrary({ activeId: next.id, documents });
      setCvData(next.data);
    } else {
      setCvLibrary({ ...cvLibrary, documents });
    }
  };
  const switchCover = (id: string) => {
    const doc = coverLibrary.documents.find((d) => d.id === id);
    if (!doc) return;
    setCoverLibrary({ ...coverLibrary, activeId: id });
    setCoverData(doc.data);
    navigate('cover-letter');
  };
  const newCover = () => {
    const doc = { id: uid('cover'), name: lang === 'bn' ? 'নতুন কভার লেটার' : 'Cover Letter', updatedAt: Date.now(), data: defaultCoverLetter(cvData) };
    setCoverLibrary({ activeId: doc.id, documents: [...coverLibrary.documents, doc] });
    setCoverData(doc.data);
    navigate('cover-letter');
  };
  const deleteCover = (id: string) => {
    const documents = removeDocument<CoverDocument>(coverLibrary.documents, id);
    if (documents === coverLibrary.documents) return;
    if (id === coverLibrary.activeId) {
      const next = documents[0];
      setCoverLibrary({ activeId: next.id, documents });
      setCoverData(next.data);
    } else {
      setCoverLibrary({ ...coverLibrary, documents });
    }
  };

  /* ---------- backup / import ---------- */
  const exportBackup = () => {
    // Sync the open editors into the exported libraries (without bumping
    // updatedAt) and include ID card, certificate and badges.
    const syncedCv: CVLibrary = {
      ...cvLibrary,
      documents: cvLibrary.documents.map((d) => (d.id === cvLibrary.activeId ? { ...d, data: cvData } : d)),
    };
    const syncedCover: CoverLibrary = {
      ...coverLibrary,
      documents: coverLibrary.documents.map((d) => (d.id === coverLibrary.activeId ? { ...d, data: coverData } : d)),
    };
    downloadTextFile('resumegenie-backup.json', serializeBackup(syncedCv, syncedCover, {
      idCard: studentIdData, certificate: certificateData, skillBadges,
    }));
    showToast(lang === 'bn' ? 'পূর্ণ ব্যাকআপ ডাউনলোড হয়েছে ✓' : 'Full backup downloaded ✓');
  };
  const importingRef = useRef(false);
  const importBackup = async (file: File) => {
    if (importingRef.current) return; // ignore double-taps / second file while reading
    importingRef.current = true;
    try {
      if (file.size > 15 * 1024 * 1024) {
        showToast(lang === 'bn' ? 'ফাইলটি অনেক বড় (সর্বোচ্চ ১৫ MB)' : 'That file is too large (max 15 MB)');
        return;
      }
      const parsed = parseImport(await file.text());
      const bn = lang === 'bn';
      if (parsed.kind === 'single-cv' && parsed.cv) {
        // A single CV is ADDED as a new document — existing CVs are kept.
        const doc = parsed.cv.documents[0];
        resetHistory();
        setCvLibrary({ activeId: doc.id, documents: [...stateRef.current.cvLibrary.documents, doc] });
        setCvData(doc.data);
        showToast(bn ? `"${doc.name}" নতুন সিভি হিসেবে যোগ হয়েছে ✓` : `"${doc.name}" added as a new CV ✓`);
        return;
      }
      const parts: string[] = [];
      if (parsed.cv) parts.push(bn ? `${parsed.cv.documents.length}টি সিভি` : `${parsed.cv.documents.length} CV(s)`);
      if (parsed.cover) parts.push(bn ? `${parsed.cover.documents.length}টি কভার লেটার` : `${parsed.cover.documents.length} cover letter(s)`);
      if (parsed.idCard) parts.push(bn ? 'আইডি কার্ড' : 'ID card');
      if (parsed.certificate) parts.push(bn ? 'সার্টিফিকেট' : 'certificate');
      if (parsed.skillBadges) parts.push(bn ? `${parsed.skillBadges.length}টি ব্যাজ` : `${parsed.skillBadges.length} badge(s)`);
      const ok = window.confirm(bn
        ? `এই ব্যাকআপ দিয়ে বর্তমান তথ্য বদলে ফেলবেন? এতে আছে: ${parts.join(', ')}। বর্তমান তথ্য মুছে যাবে — আগে পূর্ণ ব্যাকআপ ডাউনলোড করে রাখা ভালো।`
        : `Replace your current data with this backup? It contains: ${parts.join(', ')}. Current data will be overwritten — downloading a full backup first is a good idea.`);
      if (!ok) {
        showToast(bn ? 'ইমপোর্ট বাতিল হয়েছে' : 'Import cancelled');
        return;
      }
      resetHistory();
      if (parsed.cv) {
        setCvLibrary(parsed.cv);
        setCvData((parsed.cv.documents.find((d) => d.id === parsed.cv!.activeId) || parsed.cv.documents[0]).data);
      }
      if (parsed.cover) {
        setCoverLibrary(parsed.cover);
        setCoverData((parsed.cover.documents.find((d) => d.id === parsed.cover!.activeId) || parsed.cover.documents[0]).data);
      }
      if (parsed.idCard) { lastEditRef.current.id = Date.now(); setStudentIdData(parsed.idCard); }
      if (parsed.certificate) { lastEditRef.current.cert = Date.now(); setCertificateData(parsed.certificate); }
      if (parsed.skillBadges) { lastEditRef.current.badges = Date.now(); setSkillBadges(parsed.skillBadges); }
      showToast(bn ? 'ইমপোর্ট হয়েছে ✓' : 'Import successful ✓');
    } catch {
      showToast(lang === 'bn' ? 'ফাইলটি পড়া যায়নি — সঠিক ব্যাকআপ ফাইল দিন' : 'Could not read that file — choose a valid backup');
    } finally {
      importingRef.current = false;
    }
  };
  const moveSection = (index: number, dir: -1 | 1) => {
    const order = [...(cvData.activeSectionsOrder || [])];
    const j = index + dir;
    if (j < 0 || j >= order.length) return;
    [order[index], order[j]] = [order[j], order[index]];
    commitCv({ ...cvData, activeSectionsOrder: order }, true);
  };

  const handleSelectTemplate = (template: CVTemplate) => {
    commitCv(applyTemplate(cvData, template), true);
  };

  // Text a template itself applied last time (this session), so re-selecting
  // templates doesn't nag; anything else differing is treated as user text.
  const appliedTemplateTextRef = useRef<{ certTitle?: string; idBadge?: string }>({});
  const handleSelectIdCardTemplate = (template: IDCardTemplate) => {
    const current = (studentIdData.badgeText || '').trim();
    const isOwnText = current !== ''
      && current !== template.badgeText
      && current !== (appliedTemplateTextRef.current.idBadge || '');
    if (isOwnText && !window.confirm(lang === 'bn'
      ? `টেমপ্লেটটি আপনার লেখা ব্যাজ টেক্সট "${current}" বদলে "${template.badgeText}" করবে। ঠিক আছে?`
      : `This template will replace your badge text "${current}" with "${template.badgeText}". Continue?`)) {
      return;
    }
    appliedTemplateTextRef.current.idBadge = template.badgeText;
    setIsSaved(false);
    lastEditRef.current.id = Date.now();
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
      outputLanguage: template.outputLanguage ?? 'en',
    }));
  };

  const handleSelectCertificateTemplate = (template: CertificateTemplate) => {
    const current = (certificateData.title || '').trim();
    const isOwnText = current !== ''
      && current !== template.title
      && current !== INITIAL_CERTIFICATE_DATA.title
      && current !== (appliedTemplateTextRef.current.certTitle || '');
    if (isOwnText && !window.confirm(lang === 'bn'
      ? `টেমপ্লেটটি আপনার লেখা শিরোনাম "${current}" বদলে "${template.title}" করবে। ঠিক আছে?`
      : `This template will replace your title "${current}" with "${template.title}". Continue?`)) {
      return;
    }
    appliedTemplateTextRef.current.certTitle = template.title;
    setIsSaved(false);
    lastEditRef.current.cert = Date.now();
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
      outputLanguage: template.outputLanguage ?? 'en',
    }));
  };

  const handleApplySummary = (summaryText: string) => {
    const current = (cvData.summary || '').trim();
    if (current && current !== summaryText.trim() && !window.confirm(lang === 'bn'
      ? 'আপনার বর্তমান সারাংশ বদলে এই সাজেশনটি বসাবেন? (আগের অবস্থায় ফিরতে Undo ব্যবহার করুন)'
      : 'Replace your current summary with this suggestion? (Undo can bring it back)')) {
      return;
    }
    commitCv({ ...cvData, summary: summaryText }, true);
    showToast(lang === 'bn' ? 'সারাংশ বসানো হয়েছে ✓' : 'Summary applied ✓');
  };

  const handleAddBulletPoint = (bulletText: string) => {
    if (cvData.experiences.length === 0) {
      // No experience yet: create one holding the bullet instead of
      // silently doing nothing.
      commitCv({
        ...cvData,
        experiences: [{
          id: uid('exp'), title: '', company: '', location: '',
          startDate: '', endDate: '', current: false, bullets: [bulletText],
        }],
      }, true);
      showToast(lang === 'bn'
        ? 'কোনো অভিজ্ঞতা ছিল না — নতুন অভিজ্ঞতা তৈরি করে পয়েন্টটি যোগ হয়েছে ✓'
        : 'No experience yet — created one and added the point ✓');
      return;
    }
    const updated = [...cvData.experiences];
    updated[0] = { ...updated[0], bullets: [...(updated[0].bullets || []), bulletText] };
    commitCv({ ...cvData, experiences: updated }, true);
    showToast(lang === 'bn' ? 'পয়েন্টটি প্রথম অভিজ্ঞতায় যোগ হয়েছে ✓' : 'Point added to your first experience ✓');
  };

  const handleAddSkills = (skillsToAdd: string[]) => {
    const incoming = skillsToAdd.map((s) => s.trim()).filter(Boolean);
    if (!incoming.length) return;
    if (cvData.skillCategories.length === 0) {
      const seen = new Set<string>();
      const unique = incoming.filter((s) => {
        const k = s.toLowerCase();
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
      commitCv({
        ...cvData,
        skillCategories: [{
          id: uid('sc'),
          categoryName: cvData.outputLanguage === 'bn' ? 'মূল দক্ষতা' : 'Core Competencies',
          skills: unique,
        }],
      }, true);
      showToast(lang === 'bn' ? 'দক্ষতা যোগ হয়েছে ✓' : 'Skills added ✓');
      return;
    }
    const existing = cvData.skillCategories[0].skills || [];
    const seen = new Set(existing.map((s) => s.trim().toLowerCase()));
    const fresh = incoming.filter((s) => {
      const k = s.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    if (!fresh.length) {
      showToast(lang === 'bn' ? 'এই দক্ষতাগুলো আগেই আছে' : 'Those skills are already on your CV');
      return;
    }
    const updatedCategories = [...cvData.skillCategories];
    updatedCategories[0] = { ...updatedCategories[0], skills: [...existing, ...fresh] };
    commitCv({ ...cvData, skillCategories: updatedCategories }, true);
    showToast(lang === 'bn' ? 'দক্ষতা যোগ হয়েছে ✓' : 'Skills added ✓');
  };

  // Sync Verified Badges to CV Certifications (wired to the manager's
  // onSyncWithCV prop; replaces previously synced entries, keeps manual ones)
  const handleSyncBadgesToCV = () => {
    const verifiedBadges = skillBadges.filter((b) => b.showOnCV);
    if (!verifiedBadges.length) {
      showToast(lang === 'bn'
        ? 'সিভিতে দেখানোর জন্য কোনো ব্যাজ বেছে নেওয়া হয়নি'
        : 'No badges are marked "show on CV" yet');
      return;
    }
    const newCerts = verifiedBadges.map((b) => ({
      id: `cert-sync-${b.id}`,
      name: b.title,
      issuer: b.provider,
      issueDate: b.issueDate,
      credentialId: b.credentialId,
      url: b.verificationUrl,
    }));
    commitCv({
      ...cvData,
      certifications: [
        ...cvData.certifications.filter((c) => !c.id.startsWith('cert-sync-')),
        ...newCerts,
      ],
    }, true);
    showToast(lang === 'bn'
      ? `${newCerts.length}টি ব্যাজ সিভিতে যোগ হয়েছে ✓`
      : `${newCerts.length} badge(s) synced to your CV ✓`);
  };

  const handlePrintCurrent = () => {
    if (activeTab === 'dashboard' || activeTab === 'skill-badges') return; // nothing printable
    if (activeTab === 'cv-builder') {
      triggerPrint(`${cvData.profile.fullName || 'Resume'}_CV`, 'portrait');
    } else if (activeTab === 'id-creator') {
      triggerPrint(`${studentIdData.studentName || 'Student'}_ID_Card`, studentIdData.layout === 'vertical' ? 'portrait' : 'landscape');
    } else if (activeTab === 'cover-letter') {
      triggerPrint(`${coverData.senderName || 'Cover'}_Cover_Letter`, 'portrait');
    } else if (activeTab === 'certificate-maker') {
      triggerPrint(`${certificateData.recipientName || 'Certificate'}_Certificate`, 'landscape');
    }
  };

  const pdfBusyRef = useRef(false);
  const handleDownloadCurrentPDF = async () => {
    if (pdfBusyRef.current) return;
    if (activeTab === 'dashboard' || activeTab === 'skill-badges') return;
    pdfBusyRef.current = true;
    const bn = lang === 'bn';
    try {
      // On mobile the preview column is hidden in editor view; capturing a
      // display:none node yields a blank PDF. Reveal it before capturing.
      if ((activeTab === 'cv-builder' || activeTab === 'id-creator') && mobileViewMode === 'editor' && window.innerWidth < 1024) {
        setMobileViewMode('preview');
        await new Promise((r) => setTimeout(r, 350));
      }
      const { downloadElementAsPDF } = await import('./utils/exportUtils');
      let ok = false;
      let found = true;
      if (activeTab === 'cover-letter') {
        const el = document.getElementById('cover-letter-node');
        if (el) ok = await downloadElementAsPDF(el, `${coverData.senderName || 'Cover'}_Cover_Letter`, { orientation: 'portrait', format: 'a4', pixelRatio: 2.5 });
        else found = false;
      } else if (activeTab === 'certificate-maker') {
        const el = document.getElementById('certificate-print-node');
        if (el) ok = await downloadElementAsPDF(el, `${certificateData.recipientName || 'Certificate'}_Certificate`, { orientation: 'landscape', format: 'a4', pixelRatio: 2.5 });
        else found = false;
      } else if (activeTab === 'id-creator') {
        const el = document.getElementById('idcard-print-stage');
        if (el) {
          // Dual-side stage holds two cards -> A4 sheet (mirrors the ID
          // preview's own export); a single card stays true CR80 size.
          const dualSide = el.children.length > 1;
          ok = await downloadElementAsPDF(el, `${studentIdData.studentName || 'Student'}_ID_Card`, {
            orientation: studentIdData.layout === 'vertical' ? 'portrait' : 'landscape',
            format: dualSide ? 'a4' : 'cr80',
            pixelRatio: 3,
          });
        } else found = false;
      } else if (activeTab === 'cv-builder') {
        const el = document.getElementById('cv-document-node');
        if (el) ok = await downloadElementAsPDF(el, `${cvData.profile.fullName || 'Resume'}_CV`, { orientation: 'portrait', format: 'a4', pixelRatio: 2.5 });
        else found = false;
      }
      showToast(ok
        ? (bn ? 'PDF ডাউনলোড হয়েছে ✓' : 'PDF downloaded ✓')
        : !found
          ? (bn ? 'প্রিভিউ পাওয়া যায়নি — প্রিভিউ খুলে আবার চেষ্টা করুন' : 'Preview not found — open the preview and try again')
          : (bn ? 'PDF তৈরি হয়নি — আবার চেষ্টা করুন' : 'PDF failed — please try again'));
    } catch {
      showToast(bn ? 'PDF তৈরি হয়নি — আবার চেষ্টা করুন' : 'PDF failed — please try again');
    } finally {
      pdfBusyRef.current = false;
    }
  };

  return (
 <div className="rg-app-bg min-h-screen flex flex-col text-slate-900 dark:text-slate-100 font-sans overflow-x-clip">
 <a href="#workspace" onClick={(e) => { e.preventDefault(); document.getElementById('workspace')?.focus(); document.getElementById('workspace')?.scrollIntoView();}} className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[var(--rg-accent)] focus:text-white text-sm font-semibold">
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
        saveFailed={saveFailed}
        lastSavedAt={lastSavedAt}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {activeTab === 'dashboard' && (showHero ? (
        <HeroWelcome lang={lang} onDismiss={dismissHero} onStart={startFromHero} onBrowseTemplates={() => { keepTemplateModalRef.current = true; navigate('cv-builder'); setIsTemplateModalOpen(true); }} />
      ) : (
 <div className="no-print flex justify-end px-3 py-1.5">
 <button onClick={() => setShowHero(true)} className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[var(--rg-accent)] transition py-1">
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
            onDuplicateCV={(id) => setCvLibrary({ ...cvLibrary, documents: duplicateDocument(cvLibrary.documents, id, 'cv') })}
            onDeleteCV={deleteCV}
            onRenameCV={(id, name) => setCvLibrary({ ...cvLibrary, documents: renameDocument(cvLibrary.documents, id, name) })}
            onOpenCover={switchCover} onNewCover={newCover}
            onDuplicateCover={(id) => setCoverLibrary({ ...coverLibrary, documents: duplicateDocument(coverLibrary.documents, id, 'cover') })}
            onDeleteCover={deleteCover}
            onRenameCover={(id, name) => setCoverLibrary({ ...coverLibrary, documents: renameDocument(coverLibrary.documents, id, name) })}
            onExportBackup={exportBackup} onImportFile={importBackup}
            onGoTab={navigate} />
        )}

        {activeTab === 'cover-letter' && (<Suspense fallback={<TabSkeleton />}>
          <CoverLetterBuilder data={coverData} lang={lang} onChange={handleCoverChange} showToast={showToast}
            onSyncFromCV={() => handleCoverChange({ ...coverData, senderName: cvData.profile.fullName, senderTitle: cvData.profile.jobTitle, email: cvData.profile.email, phone: cvData.profile.phone, location: cvData.profile.location, primaryColor: cvData.primaryColor })} />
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
                    shape: cvData.profile.photoShape || 'circle',
                    onSave: (cropped, shape) => {
                      commitCv({
                        ...cvData,
                        profile: { ...cvData.profile, photoUrl: cropped, photoShape: shape || cvData.profile.photoShape },
                      }, true);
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
                  lastEditRef.current.id = Date.now();
                  setStudentIdData(updated);
                }}
                onOpenCrop={(imgSrc) => {
                  setImageCropData({
                    imageSrc: imgSrc,
                    shape: 'rounded',
                    onSave: (cropped) => {
                      setIsSaved(false);
                      lastEditRef.current.id = Date.now();
                      setStudentIdData((prev) => ({ ...prev, studentPhotoUrl: cropped }));
                    },
                  });
                }}
                onOpenSignature={() => {
                  setSignatureModal({
                    onSave: (sig) => {
                      setIsSaved(false);
                      lastEditRef.current.id = Date.now();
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
              lastEditRef.current.badges = Date.now();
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
              lastEditRef.current.cert = Date.now();
              setCertificateData(updated);
            }}
            onOpenSignature={(signerKey) => {
              setSignatureModal({
                onSave: (sig) => {
                  setIsSaved(false);
                  lastEditRef.current.cert = Date.now();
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
        onCvLanguageChange={(l, nextData) => commitCv(nextData ?? { ...cvData, outputLanguage: l }, true)}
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
        cvLanguage={cvData.outputLanguage === 'bn' ? 'bn' : 'en'}
      />

      {/* 6. Client-Side Image Cropper Modal */}
      {imageCropData && (
        <ImageCropperModal
          isOpen={true}
          imageSrc={imageCropData.imageSrc}
          shape={imageCropData.shape}
          onClose={() => setImageCropData(null)}
          onCropComplete={(croppedUrl, shape) => {
            imageCropData.onSave(croppedUrl, shape);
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
 <div role="status" aria-live="polite" className="rg-toast no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 rounded-full bg-[#0a1128] dark:bg-[#f6e27a] text-[#f5f0e1] dark:text-[#0a1128] border-[var(--rg-border)] text-sm font-bold shadow-sm border border-white/20 max-w-[92vw] text-center">
          {toast}
        </div>
      )}

    </div>
  );
}
