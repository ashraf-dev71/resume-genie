import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Sparkles,
  Printer,
  Download,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  Palette,
  RotateCcw,
  ChevronDown
} from 'lucide-react';
import { CVData, CVFontFamily, Language } from '../../types';
import { CVRenderer } from './CVRenderer';
import { TRANSLATIONS } from '../../data/i18n';
import { CV_TEMPLATES, resolveTemplate, applyTemplate } from '../../data/templates';
import { changeCvLanguage } from '../../lib/wizard';
import { triggerPrint } from '../../utils/helpers';
import { downloadElementAsPDF, downloadElementAsPNG } from '../../utils/exportUtils';
import { DocumentLanguageToggle } from '../DocumentLanguageToggle';

interface CVPreviewProps {
  data: CVData;
  onChange: (updated: CVData) => void;
  onOpenTemplates: () => void;
  lang: Language;
}

const PRIMARY_COLORS = ['#0f172a', '#1e3a8a', '#0369a1', '#0f766e', '#047857', '#166534', '#ea580c', '#dc2626', '#be185d', '#7c3aed', '#92400e', '#1c1917', '#0b3b5e', '#065f46'];
const SECONDARY_COLORS = ['#3b82f6', '#0ea5a4', '#38bdf8', '#10b981', '#84cc16', '#f59e0b', '#fb923c', '#ec4899', '#a78bfa', '#64748b', '#991b1b', '#d97706'];
const FONT_OPTIONS: { id: CVFontFamily; en: string; bn: string; className: string}[] = [
 { id: 'sans', en: 'Modern Sans', bn: 'মডার্ন স্যান্স', className: 'font-sans'},
 { id: 'serif', en: 'Classic Serif', bn: 'ক্লাসিক সেরিফ', className: 'font-serif'},
 { id: 'mono', en: 'Mono / Tech', bn: 'মনো / টেক', className: 'font-mono-code'},
 { id: 'display', en: 'Display', bn: 'ডিসপ্লে', className: 'font-outfit'},
 { id: 'bengali', en: 'Bangla (Hind Siliguri)', bn: 'বাংলা (হিন্দ শিলিগুড়ি)', className: 'font-bengali'},
];

export const CVPreview: React.FC<CVPreviewProps> = ({
  data,
  onChange,
  onOpenTemplates,
  lang,
}) => {
  const [zoom, setZoom] = useState(0.85);
  const [docHeight, setDocHeight] = useState(1123);
  const [isExporting, setIsExporting] = useState<'pdf' | 'png' | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [showDesign, setShowDesign] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cvDocumentRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[lang];

  const currentTemplate = resolveTemplate(data.selectedTemplateId);

  // Auto-fit scale calculation
  const getOptimalFitScale = useCallback(() => {
    if (!containerRef.current) return 0.85;
    const containerW = containerRef.current.clientWidth;
    if (containerW <= 0) return 0.85;
    const padding = containerW < 640 ? 16 : 48;
    const availableW = Math.max(160, containerW - padding);
    const a4PxWidth = 794;
    const scale = availableW / a4PxWidth;
    return Number(Math.min(1.15, Math.max(0.25, scale)).toFixed(2));
  }, []);

  // Update rendered height of document dynamically
  useEffect(() => {
    if (!cvDocumentRef.current) return;
    const updateDimensions = () => {
      if (cvDocumentRef.current) {
        setDocHeight(cvDocumentRef.current.offsetHeight || 1123);
      }
    };
    updateDimensions();
    const ro = new ResizeObserver(updateDimensions);
    ro.observe(cvDocumentRef.current);
    return () => ro.disconnect();
  }, [data]);

  // Initial responsive auto-fit on mount & on container/screen resize
  useEffect(() => {
    const handleAutoFit = () => {
      const optimal = getOptimalFitScale();
      setZoom(optimal);
    };

    const timer = setTimeout(handleAutoFit, 60);

    const handleWindowResize = () => {
      if (window.innerWidth < 1024) {
        setZoom(getOptimalFitScale());
      }
    };

    window.addEventListener('resize', handleWindowResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleWindowResize);
    };
  }, [getOptimalFitScale]);

  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.min(Math.max(0.25, Number((prev + delta).toFixed(2))), 1.4));
  };

  const handleFitScreen = () => {
    setZoom(getOptimalFitScale());
  };

  const handleActualSize = () => {
    setZoom(1.0);
  };

  const handlePrint = () => {
    triggerPrint(`${data.profile.fullName?.trim() || 'Resume'}_CV`, 'portrait');
  };

  const handleDownloadPDF = async () => {
    if (!cvDocumentRef.current || isExporting) return;
    setIsExporting('pdf');
    try {
      const filename = `${data.profile.fullName?.trim() || 'Resume'}_CV`;
      const ok = await downloadElementAsPDF(cvDocumentRef.current, filename, {
        orientation: 'portrait',
        format: 'a4',
        pixelRatio: 2.5,
      });
      if (ok) {
        setExportSuccess(true);
        setTimeout(() => setExportSuccess(false), 3000);
      }
    } finally {
      setIsExporting(null);
    }
  };

  const handleDownloadPNG = async () => {
    if (!cvDocumentRef.current || isExporting) return;
    setIsExporting('png');
    try {
      const filename = `${data.profile.fullName?.trim() || 'Resume'}_CV`;
      const ok = await downloadElementAsPNG(cvDocumentRef.current, filename, 2.5);
      if (ok) {
        setExportSuccess(true);
        setTimeout(() => setExportSuccess(false), 3000);
      }
    } finally {
      setIsExporting(null);
    }
  };

  return (
 <div className="flex flex-col h-full border-t lg:border-t-0 lg:border-l border-[var(--rg-border)]/40 dark:border-[#d4af37]/10">

      {/* Preview Action Toolbar (Pinned to top of preview, zero offset) */}
 <div className="no-print rg-card sticky top-2 z-20 mx-2 sm:mx-3 mt-2 flex flex-wrap items-center justify-between gap-2.5 px-3 sm:px-4 py-2.5 rounded-lg text-xs">

        {/* Template & Color Selector button */}
 <div className="flex items-center gap-2">
          <button
            onClick={onOpenTemplates}
 className="rg-icon-btn flex items-center gap-1.5 px-3 sm:px-3.5 py-2 min-h-[40px] font-bold text-[var(--rg-accent-hover)] dark:text-[#f6e27a]"
          >
 <Sparkles className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
 <span className="truncate max-w-[110px] sm:max-w-[180px]">{lang === 'bn' ? (currentTemplate.nameBn ?? currentTemplate.name) : currentTemplate.name}</span>
 <span className="text-[10px] bg-[var(--rg-accent-soft)] px-1.5 py-0.2 rounded font-mono">{CV_TEMPLATES.length}</span>
          </button>

          {/* Design customizer toggle (visible on mobile too) */}
          <button
            onClick={() => setShowDesign((v) => !v)}
            aria-expanded={showDesign}
 className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[38px] rounded-lg font-semibold border transition ${
              showDesign
                ? 'rg-btn-primary border-transparent'
                : 'bg-white dark:bg-[var(--rg-surface-2)] text-slate-700 dark:text-slate-200 border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] hover:bg-[var(--rg-hover-solid)] dark:hover:bg-slate-700'
            }`}
          >
 <Palette className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'ডিজাইন' : 'Design'}</span>
 <span className="w-3 h-3 rounded-full border border-white/60" style={{ backgroundColor: data.primaryColor}} />
 <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDesign ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Zoom & Fit Controls */}
 <div className="flex items-center gap-1.5 sm:gap-2">
 <div className="rg-segmented flex items-center gap-0.5">
            <button
              onClick={() => handleZoom(-0.08)}
 className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition"
              title={t.actions.zoomOut} aria-label={t.actions.zoomOut}
            >
 <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleFitScreen}
 className="px-1 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200 min-w-[38px] text-center hover:text-[var(--rg-gold-bright)]"
              title={lang === 'bn' ? 'স্ক্রিনে ফিট করতে ক্লিক করুন' : 'Click to Fit to Screen'}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              onClick={() => handleZoom(0.08)}
 className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition"
              title={t.actions.zoomIn} aria-label={t.actions.zoomIn}
            >
 <ZoomIn className="w-3.5 h-3.5" />
            </button>

 <div className="w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5" />

            {/* Fit to Screen Button */}
            <button
              onClick={handleFitScreen}
 className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium transition ${
                Math.abs(zoom - getOptimalFitScale()) < 0.04
                  ? 'bg-[var(--rg-accent)] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
              }`}
              title={lang === 'bn' ? 'পুরো সিভি স্ক্রিনের প্রস্থে ফিট করুন' : 'Fit Full CV width to screen'}
            >
 <Maximize2 className="w-3 h-3" />
              <span>{lang === 'bn' ? 'ফিট' : 'Fit'}</span>
            </button>

            {/* 100% Actual Size Button */}
            <button
              onClick={handleActualSize}
 className={`px-1.5 py-0.5 rounded text-[11px] font-medium transition ${
                Math.abs(zoom - 1.0) < 0.04
                  ? 'bg-[var(--rg-accent)] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
              }`}
              title={lang === 'bn' ? '১০০% আসল সাইজে দেখুন' : 'View at 100% full scale'}
            >
              100%
            </button>
          </div>

          {/* Actions: Download PDF, Download PNG, Print */}
 <div className="flex items-center gap-1 sm:gap-1.5">
            {exportSuccess && (
 <span className="hidden md:flex items-center gap-1 text-[11px] font-medium text-[#0f7b6c] dark:text-[#4dab9a] bg-green-50 dark:bg-green-950/40 px-2 py-1 rounded-md">
 <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'ডাউনলোড হয়েছে!' : 'Downloaded!'}</span>
              </span>
            )}

            <button
              id="btn-cv-download-pdf"
              onClick={handleDownloadPDF}
              disabled={isExporting !== null}
 className="flex items-center gap-1 sm:gap-1.5 px-3 py-2 min-h-[38px] rounded-lg font-semibold rg-btn-primary disabled:opacity-60 text-white shadow-xs transition cursor-pointer"
              title={lang === 'bn' ? 'PDF হিসেবে সিভি ডাউনলোড করুন' : 'Download CV as PDF'}
            >
              {isExporting === 'pdf' ? (
 <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
 <Download className="w-3.5 h-3.5" />
              )}
              <span>PDF</span>
            </button>

            <button
              id="btn-cv-download-png"
              onClick={handleDownloadPNG}
              disabled={isExporting !== null}
 className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg font-semibold bg-white dark:bg-[var(--rg-surface-2)] hover:bg-[var(--rg-hover-solid)] dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] disabled:opacity-60 transition cursor-pointer"
              title={lang === 'bn' ? 'PNG ছবি হিসেবে ডাউনলোড করুন' : 'Download as PNG Image'}
            >
              {isExporting === 'png' ? (
 <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
 <ImageIcon className="w-3.5 h-3.5" />
              )}
              <span>PNG</span>
            </button>

            <button
              id="btn-cv-print"
              onClick={handlePrint}
 className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg font-semibold bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] hover:bg-[var(--rg-border)] dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] transition cursor-pointer"
              title={lang === 'bn' ? 'সিভি প্রিন্ট করুন' : 'Print CV'}
            >
 <Printer className="w-3.5 h-3.5" />
              <span>{t.actions.print}</span>
            </button>
          </div>
        </div>

      </div>


      {/* Design customizer panel: colors, font, size */}
      {showDesign && (
 <div className="no-print rg-card rg-rise mx-2 sm:mx-3 mt-2 rounded-lg px-4 py-4 text-xs">
          <div className="mb-4 pb-3 border-b border-[var(--rg-border)] dark:border-[var(--rg-surface-2)]">
            <DocumentLanguageToggle uiLang={lang}
              value={data.outputLanguage === 'bn' ? 'bn' : 'en'}
              onChange={(l) => onChange(changeCvLanguage(data, l, lang))}
              labelEn="CV Language / সিভির ভাষা" labelBn="সিভির ভাষা / CV Language" />
          </div>
 <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div>
 <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
 {lang === 'bn' ? 'প্রধান রঙ' : 'Primary color'} <span className="font-mono font-normal text-slate-400">{data.primaryColor}</span>
              </div>
 <div className="flex flex-wrap items-center gap-1.5">
                {PRIMARY_COLORS.map((color) => (
                  <button key={color} onClick={() => onChange({ ...data, primaryColor: color })} style={{ backgroundColor: color }} title={color} aria-label={`${lang === 'bn' ? 'প্রধান রঙ' : 'Primary'} ${color}`}
 className={`w-6 h-6 rounded-full border transition ${data.primaryColor === color ? 'ring-2 ring-[var(--rg-accent)] ring-offset-1 scale-110' : 'border-[var(--rg-border-strong)]/60 '}`} />
                ))}
 <label className="flex items-center gap-1 ml-1 cursor-pointer" title={lang === 'bn' ? 'নিজের রঙ' : 'Custom color'}>
 <input type="color" aria-label={lang === 'bn' ? 'প্রধান রঙ বাছুন' : 'Pick primary color'} value={/^#[0-9a-fA-F]{6}$/.test(data.primaryColor) ? data.primaryColor : '#0f172a'} onChange={(e) => onChange({ ...data, primaryColor: e.target.value})} className="w-7 h-7 rounded cursor-pointer bg-transparent border border-[var(--rg-border-strong)] dark:border-slate-600 p-0.5" />
 <span className="text-slate-500 dark:text-slate-400">{lang === 'bn' ? 'কাস্টম' : 'Custom'}</span>
                </label>
              </div>
            </div>
            <div>
 <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
 {lang === 'bn' ? 'দ্বিতীয় রঙ' : 'Secondary color'} <span className="font-mono font-normal text-slate-400">{data.secondaryColor}</span>
              </div>
 <div className="flex flex-wrap items-center gap-1.5">
                {SECONDARY_COLORS.map((color) => (
                  <button key={color} onClick={() => onChange({ ...data, secondaryColor: color })} style={{ backgroundColor: color }} title={color} aria-label={`${lang === 'bn' ? 'দ্বিতীয় রঙ' : 'Secondary'} ${color}`}
 className={`w-6 h-6 rounded-full border transition ${data.secondaryColor === color ? 'ring-2 ring-[var(--rg-accent)] ring-offset-1 scale-110' : 'border-[var(--rg-border-strong)]/60 '}`} />
                ))}
 <label className="flex items-center gap-1 ml-1 cursor-pointer" title={lang === 'bn' ? 'নিজের রঙ' : 'Custom color'}>
 <input type="color" aria-label={lang === 'bn' ? 'দ্বিতীয় রঙ বাছুন' : 'Pick secondary color'} value={/^#[0-9a-fA-F]{6}$/.test(data.secondaryColor) ? data.secondaryColor : '#3b82f6'} onChange={(e) => onChange({ ...data, secondaryColor: e.target.value})} className="w-7 h-7 rounded cursor-pointer bg-transparent border border-[var(--rg-border-strong)] dark:border-slate-600 p-0.5" />
 <span className="text-slate-500 dark:text-slate-400">{lang === 'bn' ? 'কাস্টম' : 'Custom'}</span>
                </label>
              </div>
            </div>
            <div>
 <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1.5">{lang === 'bn' ? 'ফন্ট' : 'Font'}</div>
 <div className="flex flex-wrap gap-1.5">
                {FONT_OPTIONS.map((f) => {
                  const banglaCv = data.outputLanguage === 'bn';
                  const disabled = banglaCv && f.id !== 'bengali';
                  const active = banglaCv ? f.id === 'bengali' : data.fontFamily === f.id;
                  return (
                  <button key={f.id} disabled={disabled} aria-disabled={disabled}
                    onClick={() => onChange({ ...data, fontFamily: f.id })}
 className={`${f.className} px-2.5 py-1.5 rounded-lg border font-medium transition ${disabled ? 'opacity-40 cursor-not-allowed' : ''} ${active ? 'rg-btn-primary border-transparent' : 'bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] text-slate-700 dark:text-slate-200 border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] hover:bg-[var(--rg-border)] dark:hover:bg-slate-700'}`}>
                    {lang === 'bn' ? f.bn : f.en}
                  </button>
                  );
                })}
              </div>
              {data.outputLanguage === 'bn' && (
 <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'bn' ? 'বাংলা CV-তে বাংলা ফন্টই ব্যবহার হয়, তাই অন্য ফন্ট বন্ধ আছে।' : 'Bangla CVs always use the Bangla font, so other fonts are disabled.'}
                </p>
              )}
            </div>
            <div>
 <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1.5">{lang === 'bn' ? 'ফন্ট সাইজ / স্পেসিং' : 'Font size / spacing'}</div>
 <div className="flex flex-wrap items-center gap-1.5">
                {(['compact', 'normal', 'spacious'] as const).map((size) => (
                  <button key={size} onClick={() => onChange({ ...data, fontSize: size })}
 className={`px-2.5 py-1.5 rounded-lg border font-medium capitalize transition ${data.fontSize === size ? 'rg-btn-primary border-transparent' : 'bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] text-slate-700 dark:text-slate-200 border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] hover:bg-[var(--rg-border)] dark:hover:bg-slate-700'}`}>
                    {lang === 'bn' ? (size === 'compact' ? 'ছোট' : size === 'normal' ? 'সাধারণ' : 'বড়') : size}
                  </button>
                ))}
                <button
                  onClick={() => onChange({ ...applyTemplate({ ...data, declarationUserSet: undefined } as CVData, currentTemplate), fontSize: 'normal' })}
 className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] bg-white dark:bg-[var(--rg-surface-2)] text-slate-600 dark:text-slate-300 hover:bg-[var(--rg-hover-solid)] dark:hover:bg-slate-700 font-medium transition"
                  title={lang === 'bn' ? 'টেমপ্লেটের ডিফল্টে ফিরুন' : 'Reset to template defaults'}
                >
 <RotateCcw className="w-3.5 h-3.5" />
                  {lang === 'bn' ? 'রিসেট' : 'Reset to template'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Scrollable Canvas Area */}
      <div
        ref={containerRef}
 className="print-stage rg-preview-stage flex-1 overflow-auto p-2 sm:p-6 flex flex-col items-center justify-start"
      >
        <div
 className="print-document-wrap rg-doc-shadow transition-all duration-150 rounded-md bg-white relative shrink-0 my-2 sm:my-4 overflow-hidden"
          style={{
            width: `${Math.round(794 * zoom)}px`,
            height: `${Math.round(docHeight * zoom)}px`,
          }}
        >
          <div
            ref={cvDocumentRef}
            id="cv-document-node"
 className="print-document bg-white origin-top-left absolute top-0 left-0"
            style={{
              width: '794px',
              minWidth: '794px',
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
            }}
          >
            <CVRenderer data={data} />
          </div>
        </div>
      </div>

    </div>
  );
};
