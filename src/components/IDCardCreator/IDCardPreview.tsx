import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ID_CARD_TEMPLATES } from '../../data/idCardTemplates';
import {
  Printer,
  RotateCw,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Check,
  ShieldCheck,
  Download,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { StudentIDData, Language } from '../../types';
import { IDCardRenderer } from './IDCardRenderer';
import { TRANSLATIONS } from '../../data/i18n';
import { triggerPrint } from '../../utils/helpers';
import { downloadElementAsPDF, downloadElementAsPNG } from '../../utils/exportUtils';

interface IDCardPreviewProps {
  data: StudentIDData;
  lang: Language;
  onOpenTemplates?: () => void;
}

export const IDCardPreview: React.FC<IDCardPreviewProps> = ({
  data,
  lang,
  onOpenTemplates,
}) => {
  const [isBackSide, setIsBackSide] = useState(false);
  const [showBoth, setShowBoth] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isExporting, setIsExporting] = useState<'pdf' | 'png' | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardStageRef = useRef<HTMLDivElement>(null);
  const singleCardRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[lang];

  const computeFitZoom = useCallback(() => {
    if (!containerRef.current) return 1.0;
    const containerW = containerRef.current.clientWidth;
    if (containerW <= 0) return 1.0;
    const padding = containerW < 640 ? 24 : 64;
    const availableW = Math.max(160, containerW - padding);
    let targetW = data.layout === 'vertical' ? 320 : 500;
    if (showBoth) {
      targetW = data.layout === 'vertical' ? 680 : 520;
    }
    const scale = availableW / targetW;
    return Number(Math.min(1.2, Math.max(0.35, scale)).toFixed(2));
  }, [data.layout, showBoth]);

  useEffect(() => {
    const handleInitialFit = () => {
      if (window.innerWidth < 1024) {
        setZoom(computeFitZoom());
      }
    };
    const timer = setTimeout(handleInitialFit, 50);
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setZoom(computeFitZoom());
      }
    };
    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [computeFitZoom]);

  const handlePrint = () => {
    triggerPrint(`${data.studentName || 'Student'}_ID_Card`);
  };

  const handleDownloadPDF = async () => {
    const target = showBoth ? cardStageRef.current : singleCardRef.current;
    if (!target || isExporting) return;
    setIsExporting('pdf');
    try {
      const filename = `${data.studentName || 'Student'}_ID_Card`;
      const ok = await downloadElementAsPDF(target, filename, {
        orientation: showBoth ? 'landscape' : data.layout === 'vertical' ? 'portrait' : 'landscape',
        format: showBoth ? 'a4' : 'cr80',
        pixelRatio: 3,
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
    const target = showBoth ? cardStageRef.current : singleCardRef.current;
    if (!target || isExporting) return;
    setIsExporting('png');
    try {
      const filename = `${data.studentName || 'Student'}_ID_Card`;
      const ok = await downloadElementAsPNG(target, filename, 3);
      if (ok) {
        setExportSuccess(true);
        setTimeout(() => setExportSuccess(false), 3000);
      }
    } finally {
      setIsExporting(null);
    }
  };

  return (
 <div className="print-preview flex flex-col h-full min-h-0 border-t lg:border-t-0 lg:border-l border-[var(--rg-border)] dark:border-[var(--rg-surface-2)]">

      {/* Top Controls Toolbar */}
 <div className="no-print sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2.5 px-3 sm:px-4 py-2.5 rg-card text-xs">

        {/* Flip & View Modes */}
 <div className="flex items-center gap-2">
          {onOpenTemplates && (
            <button
              onClick={onOpenTemplates}
 className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg font-bold rg-btn-primary text-white shadow-xs transition"
            >
 <Sparkles className="w-3.5 h-3.5 text-gray-300" />
              <span>{ID_CARD_TEMPLATES.length} Templates</span>
            </button>
          )}

          <button
            onClick={() => {
              setShowBoth(false);
              setIsBackSide((prev) => !prev);
            }}
 className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg font-semibold bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] hover:bg-[var(--rg-accent-soft)] border border-[var(--rg-border)] dark:border-[var(--rg-border)] transition"
          >
 <RotateCw className="w-3.5 h-3.5" />
            <span>{isBackSide ? t.actions.frontSide : t.actions.backSide}</span>
          </button>

          <button
            onClick={() => setShowBoth((prev) => !prev)}
 className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-semibold border transition ${
              showBoth
                ? 'bg-[var(--rg-accent)] text-white border-[#b8912a]'
                : 'bg-white dark:bg-[var(--rg-surface-2)] text-slate-700 dark:text-slate-300 border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]'
            }`}
          >
            {lang === 'bn' ? 'দুই পাশ' : 'Dual Side'}
          </button>
        </div>

        {/* Zoom & Print */}
 <div className="flex items-center gap-1.5 sm:gap-2">
 <div className="rg-segmented flex items-center gap-0.5">
            <button
              onClick={() => setZoom((z) => Math.max(0.35, Number((z - 0.08).toFixed(2))))}
 className="p-1 rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700"
              title={lang === 'bn' ? 'ছোট করুন' : 'Zoom Out'}
            >
 <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(computeFitZoom())}
 className="px-1 text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300 min-w-[36px] text-center hover:text-[var(--rg-gold-bright)]"
              title={lang === 'bn' ? 'স্ক্রিনে ফিট করতে ক্লিক করুন' : 'Click to Fit to Screen'}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.08).toFixed(2))))}
 className="p-1 rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700"
              title={lang === 'bn' ? 'বড় করুন' : 'Zoom In'}
            >
 <ZoomIn className="w-3.5 h-3.5" />
            </button>

 <div className="w-px h-3.5 bg-slate-300 dark:bg-slate-700 mx-0.5" />

            <button
              onClick={() => setZoom(computeFitZoom())}
 className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium transition ${
                Math.abs(zoom - computeFitZoom()) < 0.04
                  ? 'bg-[var(--rg-accent)] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
              }`}
              title={lang === 'bn' ? 'আইডি কার্ড স্ক্রিনের প্রস্থে ফিট করুন' : 'Fit ID Card to screen width'}
            >
 <Maximize2 className="w-3 h-3" />
              <span>{lang === 'bn' ? 'ফিট' : 'Fit'}</span>
            </button>

            <button
              onClick={() => setZoom(1.0)}
 className={`px-1.5 py-0.5 rounded text-[11px] font-medium transition ${
                Math.abs(zoom - 1.0) < 0.04
                  ? 'bg-[var(--rg-accent)] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
              }`}
              title={lang === 'bn' ? 'আসল ১০০% সাইজ' : 'Actual 100% Size'}
            >
              100%
            </button>
          </div>

          {/* Actions: Download PDF, Download PNG, Print */}
 <div className="flex items-center gap-1 sm:gap-1.5">
            {exportSuccess && (
 <span className="hidden sm:flex items-center gap-1 text-[11px] font-medium text-[#0f7b6c] dark:text-[#4dab9a] bg-green-50 dark:bg-green-950/40 px-2 py-1 rounded-md">
 <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'ডাউনলোড হয়েছে!' : 'Downloaded!'}</span>
              </span>
            )}

            <button
              id="btn-idcard-download-pdf"
              onClick={handleDownloadPDF}
              disabled={isExporting !== null}
 className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg font-semibold rg-btn-primary disabled:opacity-60 text-white shadow-xs transition cursor-pointer"
              title={lang === 'bn' ? 'PDF হিসেবে আইডি কার্ড ডাউনলোড করুন' : 'Download ID Card as PDF'}
            >
              {isExporting === 'pdf' ? (
 <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
 <Download className="w-3.5 h-3.5" />
              )}
              <span>PDF</span>
            </button>

            <button
              id="btn-idcard-download-png"
              onClick={handleDownloadPNG}
              disabled={isExporting !== null}
 className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg font-semibold bg-white dark:bg-[var(--rg-surface-2)] hover:bg-[var(--rg-hover-solid)] dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] disabled:opacity-60 transition cursor-pointer"
              title={lang === 'bn' ? 'PNG ছবি হিসেবে ডাউনলোড করুন' : 'Download as High-Res PNG Image'}
            >
              {isExporting === 'png' ? (
 <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
 <ImageIcon className="w-3.5 h-3.5" />
              )}
 <span className="hidden xs:inline sm:inline">PNG</span>
            </button>

            <button
              id="btn-idcard-print"
              onClick={handlePrint}
 className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg font-semibold bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] hover:bg-[var(--rg-border)] dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] transition cursor-pointer"
              title={lang === 'bn' ? 'আইডি কার্ড প্রিন্ট করুন' : 'Print ID Card'}
            >
 <Printer className="w-3.5 h-3.5" />
 <span className="hidden sm:inline">{t.actions.print}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Main Card Stage */}
      <div
        ref={containerRef}
 className="flex-1 overflow-auto p-4 sm:p-10 flex flex-col items-center justify-start min-h-[400px]"
      >
        <div
          ref={cardStageRef}
          id="idcard-print-stage"
 className="print-document transition-transform duration-200 flex flex-wrap gap-8 items-center justify-center"
          style={{ transform: `scale(${zoom})` }}
        >
          {showBoth ? (
            <>
              {/* {lang === 'bn' ? 'দুই পাশ' : 'Dual Side'}: Front & Back side-by-side */}
 <div className="flex flex-col items-center gap-2">
 <span className="no-print export-excluded text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {lang === 'bn' ? 'সামনের পাশ (CR80)' : 'Front Side (CR80)'}
                </span>
                <IDCardRenderer data={data} isBackSide={false} lang={lang} />
              </div>
 <div className="flex flex-col items-center gap-2">
 <span className="no-print export-excluded text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {lang === 'bn' ? 'পেছনের পাশ (CR80)' : 'Back Side (CR80)'}
                </span>
                <IDCardRenderer data={data} isBackSide={true} lang={lang} />
              </div>
            </>
          ) : (
 <div className="flex flex-col items-center gap-3">
 <span className="no-print export-excluded text-xs font-bold text-slate-500 uppercase tracking-wider">
                {isBackSide ? (lang === 'bn' ? 'পেছনের পাশ (যাচাই ও QR)' : 'Back Side (Verification & QR)') : (lang === 'bn' ? 'সামনের পাশ (পরিচয়)' : 'Front Side (Student Identity)')}
              </span>
              <div ref={singleCardRef}><IDCardRenderer data={data} isBackSide={isBackSide} lang={lang} /></div>
            </div>
          )}
        </div>

        {/* Legal Disclaimer Pill for ID cards */}
 <div className="no-print mt-8 max-w-md p-3 rounded-xl bg-gray-50 dark:bg-gray-950/30 border border-gray-200/70 dark:border-gray-900/40 text-center text-[11px] text-gray-800 dark:text-gray-300">
 <ShieldCheck className="w-4 h-4 inline mr-1 text-gray-600" />
          {lang === 'bn' ? 'স্ট্যান্ডার্ড CR80 মাপ (85.6mm × 53.98mm)। শুধু ব্যক্তিগত, শিক্ষামূলক ও অনুমোদিত ক্যাম্পাস পরিচয়ের জন্য।' : 'Standard CR80 dimensions (85.6mm × 53.98mm). Strictly intended for personal, educational, and authorized campus identification.'}
        </div>
      </div>

    </div>
  );
};
