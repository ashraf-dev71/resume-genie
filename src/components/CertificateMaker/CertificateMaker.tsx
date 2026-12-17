import React, { useState, useRef, useEffect } from 'react';
import {
  Award,
  Printer,
  RotateCcw,
  Sparkles,
  PenTool,
  ShieldCheck,
  Check,
  Calendar,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  Star,
  Shield,
  Palette,
  QrCode,
  Cpu,
  Leaf,
  Trophy,
  Dumbbell,
  BadgeCheck
} from 'lucide-react';
import { CertificateData, Language, CertificateLayoutType } from '../../types';
import { TRANSLATIONS } from '../../data/i18n';
import { INITIAL_CERTIFICATE_DATA } from '../../data/initialData';
import { triggerPrint } from '../../utils/helpers';
import { downloadElementAsPDF, downloadElementAsPNG } from '../../utils/exportUtils';
import { CERTIFICATE_TEMPLATES } from '../../data/certificateTemplates';
import { CERT_LABELS, CERT_WORDING } from '../../lib/certificateLabels';
import { DocumentLanguageToggle } from '../DocumentLanguageToggle';

interface CertificateMakerProps {
  data: CertificateData;
  onChange: (updated: CertificateData) => void;
  onOpenSignature: (signerKey: 'sign1' | 'sign2') => void;
  onOpenTemplates?: () => void;
  lang?: Language;
}

export const CertificateMaker: React.FC<CertificateMakerProps> = ({
  data,
  onChange,
  onOpenSignature,
  onOpenTemplates,
  lang = 'en',
}) => {
  const [zoom, setZoom] = useState(0.85);
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const [isExporting, setIsExporting] = useState<'pdf' | 'png' | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const certificateCardRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const bn = lang === 'bn';
  // Printed labels follow the CERTIFICATE language, not website UI language.
  const outLang: Language = data.outputLanguage === 'bn' || data.outputLanguage === 'en'
    ? data.outputLanguage
    : (data.selectedTemplateId === 'bangla-certificate' ? 'bn' : 'en');
  const L = CERT_LABELS[outLang];
  const stripPrefix = (v: string | undefined, words: string[]) => {
    let out = (v || '').trim();
    for (const w of words) out = out.replace(new RegExp(`^${w}\\s*`, 'i'), '');
    return out;
  };
  const positionText = outLang === 'bn'
    ? (data.position || '').replace(/First Position/i, 'প্রথম স্থান').replace(/Second Position/i, 'দ্বিতীয় স্থান').replace(/Third Position/i, 'তৃতীয় স্থান')
    : (data.position || '');
  const bdLine = [
    data.recipientClass && `${L.classLabel} ${stripPrefix(data.recipientClass, ['Class', 'শ্রেণি'])}`,
    data.roll && `${L.roll} ${stripPrefix(data.roll, ['Roll', 'রোল'])}`,
    data.session && `${L.session} ${stripPrefix(data.session, ['Session', 'শিক্ষাবর্ষ', 'সেশন'])}`,
    positionText,
  ].filter(Boolean).join(' • ');
  const recipientLen = (data.recipientName || L.recipientName).length;
  const recipientFontSize = recipientLen > 44 ? 22 : recipientLen > 32 ? 27 : recipientLen > 24 ? 31 : undefined;
  const certDescription = bdLine ? `${bdLine}. ${data.description || L.description}` : data.description;

  // Responsive Auto-Scaling Calculation
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const padding = rect.width < 640 ? 16 : 48;
      const availableW = rect.width - padding;
      const availableH = rect.height > 100 ? rect.height - padding : 9999;
      if (availableW > 0) {
        const scaleW = availableW / 842;
        const scaleH = availableH / 595;
        const optimalScale = Math.min(scaleW, scaleH);
        setZoom(Number(Math.max(0.22, Math.min(optimalScale, 1.05)).toFixed(2)));
      }
    };

    handleResize();
    const ro = new ResizeObserver(handleResize);
    if (containerRef.current) {
      ro.observe(containerRef.current);
    }
    return () => ro.disconnect();
  }, []);

  const handlePrint = () => {
    triggerPrint(`${data.recipientName || L.recipientName}_Certificate`, 'landscape');
  };

  const handleDownloadPDF = async () => {
    if (!certificateCardRef.current || isExporting) return;
    setIsExporting('pdf');
    try {
      const filename = `${data.recipientName || L.recipientName}_Certificate`;
      const ok = await downloadElementAsPDF(certificateCardRef.current, filename, {
        orientation: 'landscape',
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
    if (!certificateCardRef.current || isExporting) return;
    setIsExporting('png');
    try {
      const filename = `${data.recipientName || L.recipientName}_Certificate`;
      const ok = await downloadElementAsPNG(certificateCardRef.current, filename, 2.5);
      if (ok) {
        setExportSuccess(true);
        setTimeout(() => setExportSuccess(false), 3000);
      }
    } finally {
      setIsExporting(null);
    }
  };

  const handleFitScreen = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const padding = rect.width < 640 ? 16 : 48;
    const availableW = rect.width - padding;
    const availableH = rect.height > 100 ? rect.height - padding : 9999;
    const scaleW = availableW / 842;
    const scaleH = availableH / 595;
    setZoom(Number(Math.max(0.22, Math.min(Math.min(scaleW, scaleH), 1.05)).toFixed(2)));
  };

  const primaryColor = data.primaryColor || '#b45309';
  const secondaryColor = data.secondaryColor || '#78350f';
  const accentColor = data.accentColor || '#fef3c7';
  const backgroundColor = data.backgroundColor || '#fcfbf7';
  const borderStyle = data.borderStyle || 'double-gold';
  const sealType = data.sealType || 'gold-sunburst';
  const fontPairing = data.fontPairing || 'serif-regal';

  // Determine effective layout archetype
  const effectiveLayoutType: CertificateLayoutType = data.layoutType || (
    borderStyle === 'vintage-guilloche' ? 'classic-royal'
    : borderStyle === 'modern-geometric' ? 'modern-bauhaus'
    : borderStyle === 'ribbon-frame' ? 'corporate-sash'
    : borderStyle === 'cyber-bracket' ? 'cyber-matrix'
    : borderStyle === 'diploma-classic' ? 'academic-diploma'
    : borderStyle === 'botanical-ivy' ? 'botanical-ivy'
    : borderStyle === 'minimalist-line' ? 'minimalist-monoline'
    : 'classic-royal'
  );

  // Determine font family classes
  const getHeadingFont = () => {
    if (outLang === 'bn') return 'font-bengali';
    if (fontPairing === 'cinzel-academic') return 'font-cinzel';
    if (fontPairing === 'playfair-modern') return 'font-serif-display';
    if (fontPairing === 'sans-tech') return 'font-mono uppercase';
    return 'font-serif';
  };

  const getRecipientFont = () => {
    if (outLang === 'bn') return 'font-bengali font-bold';
    if (fontPairing === 'cinzel-academic') return 'font-cinzel';
    if (fontPairing === 'playfair-modern') return 'font-serif-display italic';
    if (fontPairing === 'sans-tech') return 'font-mono font-bold tracking-widest';
    return 'font-serif font-bold';
  };

  // Render Seal Graphic
  const renderSeal = () => {
    if (sealType === 'silver-star') {
      return (
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 rounded-full border-2 border-slate-300 bg-gradient-to-tr from-slate-200 via-slate-100 to-white flex flex-col items-center justify-center p-1 shadow-md text-center">
            <Star className="w-5 h-5 mb-0.5 text-slate-700 fill-slate-700" />
            <span className="text-[7px] font-bold uppercase tracking-widest leading-none text-slate-800">
              {L.accredited}
            </span>
          </div>
          <span className="text-[9px] font-mono text-slate-400 mt-1">{L.id}: {data.certificateId || 'CERT-2026'}</span>
          <span className="text-[9px] text-slate-500">{L.date}: {data.issueDate || L.issued}</span>
        </div>
      );
    }

    if (sealType === 'emerald-shield') {
      return (
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 rounded-full border-2 border-emerald-600 bg-gradient-to-tr from-emerald-100 to-emerald-50 flex flex-col items-center justify-center p-1 shadow-md text-center">
            <ShieldCheck className="w-5 h-5 mb-0.5 text-emerald-700" />
            <span className="text-[7px] font-bold uppercase tracking-widest leading-none text-emerald-800">
              {L.excellence}
            </span>
          </div>
          <span className="text-[9px] font-mono text-slate-400 mt-1">{L.id}: {data.certificateId || 'CERT-2026'}</span>
          <span className="text-[9px] text-slate-500">{L.date}: {data.issueDate || L.issued}</span>
        </div>
      );
    }

    if (sealType === 'sapphire-ribbon') {
      return (
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 rounded-full border-2 border-[#b8912a] bg-gradient-to-tr from-blue-100 to-blue-50 flex flex-col items-center justify-center p-1 shadow-md text-center">
            <CheckCircle2 className="w-5 h-5 mb-0.5 text-blue-700" />
            <span className="text-[7px] font-bold uppercase tracking-widest leading-none text-blue-800">
              {L.verified}
            </span>
          </div>
          <span className="text-[9px] font-mono text-slate-400 mt-1">{L.id}: {data.certificateId || 'CERT-2026'}</span>
          <span className="text-[9px] text-slate-500">{L.date}: {data.issueDate || L.issued}</span>
        </div>
      );
    }

    // Default Gold Sunburst Seal
    return (
      <div className="flex flex-col items-center">
        <div
          className="w-16 h-16 rounded-full border-2 flex flex-col items-center justify-center p-1 shadow-inner text-center relative"
          style={{ borderColor: primaryColor, backgroundColor: accentColor }}
        >
          <Award className="w-5 h-5 mb-0.5" style={{ color: primaryColor }} />
          <span className="text-[7px] font-bold uppercase tracking-widest leading-none" style={{ color: primaryColor }}>
            {L.officialSeal}
          </span>
        </div>
        <span className="text-[9px] font-mono text-slate-400 mt-1">
          {L.id}: {data.certificateId || 'CERT-2026-001'}
        </span>
        <span className="text-[9px] text-slate-500">
          {data.issueDate || L.issued}
        </span>
      </div>
    );
  };

  // =========================================================================
  // SUB-LAYOUT: MODERN BAUHAUS (Asymmetric Split Architecture)
  // =========================================================================
  const renderBauhausLayout = () => (
    <div className="flex h-full w-full">
      {/* Left 230px Solid Color Block */}
      <div
        className="w-[230px] h-full p-8 flex flex-col justify-between text-white shrink-0 relative overflow-hidden"
        style={{ backgroundColor: primaryColor }}
      >
        <div className="space-y-2">
          <div className="w-10 h-10 rounded bg-white/20 flex items-center justify-center backdrop-blur-xs">
            <Award className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-bold text-xs uppercase tracking-widest text-white/90">
            {(data.organization || data.organizationName) || L.organization}
          </h3>
        </div>

        {/* Rotated Vertical Title */}
        <div className="my-auto transform -rotate-90 origin-left translate-y-24 translate-x-4">
          <span className="text-xl font-black uppercase tracking-[0.3em] whitespace-nowrap text-white/95">
            {L.honoraryAward}
          </span>
        </div>

        <div className="space-y-1 font-mono text-[10px] text-white/80 border-t border-white/20 pt-3">
          <div>{L.credentialId}:</div>
          <div className="font-bold text-white">{data.certificateId || 'CERT-2026-001'}</div>
          <div>{L.date}: {data.issueDate || '2026'}</div>
        </div>
      </div>

      {/* Right Content Area */}
      <div className="flex-1 p-10 flex flex-col justify-between bg-white text-slate-900">
        <div className="space-y-1">
          <div className="w-6 h-6 bg-rose-600 mb-2" />
          <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">
            {data.title || L.title}
          </h1>
          <p className="text-xs text-slate-500 font-medium">{L.conferredUpon}</p>
        </div>

        <div className="my-auto py-4">
          <h2
            className="text-4xl font-black tracking-tight text-slate-950 pb-2 border-b-4 inline-block break-words [overflow-wrap:anywhere] max-w-full"
            style={{ borderColor: primaryColor, fontSize: recipientFontSize }}
          >
            {data.recipientName || L.recipientName}
          </h2>
          <p className="max-w-xl text-xs text-slate-600 mt-4 leading-relaxed font-sans">
            {certDescription || L.description}
          </p>
        </div>

        {/* Bottom Signatories + Minimalist Stamp */}
        <div className="flex items-end justify-between pt-4 border-t border-slate-200">
          <div className="space-y-1">
            {data.signatory1Signature ? (
              <img src={data.signatory1Signature} alt="Sign" className="h-8 object-contain" />
            ) : (
              <div className="h-6 w-32 border-b-2 border-slate-900" />
            )}
            <span className="font-bold text-xs block text-slate-900">{data.signatory1Name || L.signatoryName}</span>
            <span className="text-[10px] text-slate-500 block">{data.signatory1Title || L.authorizedSignatory}</span>
          </div>

          <div className="w-16 h-16 rounded-full border-4 border-slate-900 flex items-center justify-center p-1 text-center font-bold text-[8px] uppercase tracking-wider">
            {L.officialStamp}
          </div>

          <div className="space-y-1 text-right">
            {data.signatory2Signature ? (
              <img src={data.signatory2Signature} alt="Sign" className="h-8 object-contain ml-auto" />
            ) : (
              <div className="h-6 w-32 border-b-2 border-slate-900 ml-auto" />
            )}
            <span className="font-bold text-xs block text-slate-900">{data.signatory2Name || L.signatoryName}</span>
            <span className="text-[10px] text-slate-500 block">{data.signatory2Title || L.authorizedSignatory}</span>
          </div>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // SUB-LAYOUT: CORPORATE SASH (Executive Diagonal Banner Sash & Medallion)
  // =========================================================================
  const renderCorporateSashLayout = () => (
    <div className="relative h-full w-full p-10 flex flex-col justify-between bg-white text-slate-900 overflow-hidden border-8 border-slate-800">
      {/* 45-Degree Diagonal Ribbon Sash in Corner */}
      <div
        className="absolute -top-7 -left-12 w-48 py-2 text-white text-center font-bold text-[10px] tracking-widest uppercase shadow-lg transform -rotate-45"
        style={{ backgroundColor: primaryColor }}
      >
        ★ {L.excellence} ★
      </div>

      {/* Corporate Header */}
      <div className="text-center pt-2 pl-12 pr-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.25em]" style={{ color: primaryColor }}>
          {(data.organization || data.organizationName) || L.organization}
        </h3>
        <h1 className="text-3xl font-serif font-bold text-slate-900 mt-1 uppercase tracking-wide">
          {data.title || L.title}
        </h1>
        <div className="w-24 h-0.5 mx-auto mt-2" style={{ backgroundColor: primaryColor }} />
      </div>

      {/* Recipient */}
      <div className="text-center my-auto py-2">
        <span className="text-xs text-slate-500 italic block mb-1">{L.presentedDistinction}</span>
        <h2
          className="text-4xl font-serif font-bold tracking-tight pb-2 inline-block px-8 break-words [overflow-wrap:anywhere] max-w-full"
          style={{ color: secondaryColor, fontSize: recipientFontSize }}
        >
          {data.recipientName || L.recipientName}
        </h2>
        <p className="max-w-xl mx-auto text-xs text-slate-600 mt-3 leading-relaxed">
          {certDescription || L.description}
        </p>
      </div>

      {/* Bottom Signatures + Medallion */}
      <div className="flex items-end justify-between px-6 pb-2">
        <div className="text-center w-44">
          {data.signatory1Signature ? (
            <img src={data.signatory1Signature} alt="Sign" className="h-8 max-w-[120px] object-contain mx-auto" />
          ) : (
            <div className="h-7 w-28 border-b border-slate-400 mx-auto" />
          )}
          <div className="border-t border-slate-300 pt-1 mt-1">
            <span className="font-bold text-xs block text-slate-900">{data.signatory1Name || L.signatoryName}</span>
            <span className="text-[10px] text-slate-500">{data.signatory1Title || L.authorizedSignatory}</span>
          </div>
        </div>

        {renderSeal()}

        <div className="text-center w-44">
          {data.signatory2Signature ? (
            <img src={data.signatory2Signature} alt="Sign" className="h-8 max-w-[120px] object-contain mx-auto" />
          ) : (
            <div className="h-7 w-28 border-b border-slate-400 mx-auto" />
          )}
          <div className="border-t border-slate-300 pt-1 mt-1">
            <span className="font-bold text-xs block text-slate-900">{data.signatory2Name || L.signatoryName}</span>
            <span className="text-[10px] text-slate-500">{data.signatory2Title || L.authorizedSignatory}</span>
          </div>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // SUB-LAYOUT: CYBER MATRIX (Tech & Bootcamp Developer Certificate)
  // =========================================================================
  const renderCyberMatrixLayout = () => (
    <div className="relative h-full w-full p-8 flex flex-col justify-between bg-slate-950 text-cyan-300 font-mono border-2 border-cyan-500/80 overflow-hidden select-none">
      {/* HUD Reticle Corners */}
      <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-cyan-400" />
      <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-cyan-400" />
      <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-cyan-400" />
      <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-cyan-400" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-800 pb-3">
        <div className="flex items-center gap-2">
          <Cpu className="w-6 h-6 text-cyan-400" />
          <div>
            <h3 className="font-bold text-xs uppercase tracking-widest text-cyan-200">
              {(data.organization || data.organizationName) || L.organization}
            </h3>
            <p className="text-[9px] text-cyan-500">{L.engineeringNode}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-950 border border-cyan-500 text-[10px] text-cyan-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{L.verifiedOnChain}</span>
        </div>
      </div>

      {/* Center Body */}
      <div className="text-center my-auto py-2">
        <span className="text-[10px] text-cyan-500 tracking-widest uppercase block mb-1">
          {L.mastery}
        </span>
        <h1 className="text-2xl font-bold tracking-wider text-white uppercase mb-4">
          {data.title || L.title}
        </h1>

        <span className="text-xs text-slate-400 block mb-1">{L.conferredOperator}</span>
        <h2 className="text-3xl font-black tracking-widest text-cyan-300 uppercase py-1 border-b border-cyan-800 inline-block px-8 break-words [overflow-wrap:anywhere] max-w-full" style={{ fontSize: recipientFontSize }}>
          {data.recipientName || L.recipientName}
        </h2>
        <p className="max-w-xl mx-auto text-[11px] text-slate-400 mt-3 leading-relaxed">
          {certDescription || L.description}
        </p>
      </div>

      {/* Cryptographic Verification Box + Signatures */}
      <div className="flex items-end justify-between border-t border-cyan-900 pt-3 text-[10px]">
        <div className="space-y-0.5">
          {data.signatory1Signature && <img src={data.signatory1Signature} alt="Sign" className="h-7 max-w-[110px] object-contain bg-white/90 rounded px-1" />}
          <span className="text-slate-500 block">{L.authorizedLead}</span>
          <span className="font-bold text-white block">{data.signatory1Name || L.signatoryName}</span>
          <span className="text-cyan-600 block">{data.signatory1Title || L.authorizedSignatory}</span>
        </div>

        <div className="p-2 bg-slate-900 rounded border border-cyan-700 text-center font-mono">
          <div className="text-[8px] text-slate-400">{L.hashVerification}</div>
          <div className="text-[10px] text-emerald-400 font-bold">8f4b-2a99-10e3-4c91</div>
          <div className="text-[8px] text-cyan-500 mt-0.5">{L.id}: {data.certificateId || 'CERT-CYBER-01'} • {L.date}: {data.issueDate || L.issued}</div>
        </div>

        <div className="space-y-0.5 text-right">
          {data.signatory2Signature && <img src={data.signatory2Signature} alt="Sign" className="h-7 max-w-[110px] object-contain bg-white/90 rounded px-1 ml-auto" />}
          <span className="text-slate-500 block">{L.securityChair}</span>
          <span className="font-bold text-white block">{data.signatory2Name || L.signatoryName}</span>
          <span className="text-cyan-600 block">{data.signatory2Title || L.authorizedSignatory}</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // SUB-LAYOUT: ART DECO (1920s Gatsby Stepped Border & Obsidian Luxury)
  // =========================================================================
  const renderArtDecoLayout = () => (
    <div className="relative h-full w-full p-10 flex flex-col justify-between bg-slate-900 text-amber-300 border-8 border-amber-600 select-none">
      {/* Stepped Art Deco Corners */}
      <div className="absolute inset-2 border-2 border-amber-500/60 pointer-events-none" />
      <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-amber-400" />
      <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-amber-400" />
      <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-amber-400" />
      <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-amber-400" />

      {/* Header */}
      <div className="text-center pt-2">
        <h3 className="text-xs font-bold uppercase tracking-[0.35em] text-amber-400">
          {(data.organization || data.organizationName) || L.organization}
        </h3>
        <h1 className="text-3xl font-serif font-black tracking-widest text-amber-200 mt-2 uppercase">
          {data.title || L.title}
        </h1>
        <div className="flex items-center justify-center gap-2 mt-2">
          <div className="w-8 h-px bg-amber-500" />
          <div className="w-2 h-2 rotate-45 bg-amber-400" />
          <div className="w-8 h-px bg-amber-500" />
        </div>
      </div>

      {/* Recipient */}
      <div className="text-center my-auto py-2">
        <span className="text-xs text-amber-500 italic block mb-1 tracking-widest">{L.presentedAdmiration}</span>
        <h2 className="text-4xl font-serif font-bold tracking-wider text-amber-100 pb-2 inline-block px-10 border-b-2 border-amber-500 break-words [overflow-wrap:anywhere] max-w-full" style={{ fontSize: recipientFontSize }}>
          {data.recipientName || L.recipientName}
        </h2>
        <p className="max-w-xl mx-auto text-xs text-amber-200/80 mt-4 leading-relaxed font-serif">
          {certDescription || L.description}
        </p>
      </div>

      {/* Bottom Signatures + Deco Starburst */}
      <div className="flex items-end justify-between px-6 pb-2 text-xs">
        <div className="text-center w-44">
          {data.signatory1Signature ? <img src={data.signatory1Signature} alt="Sign" className="h-8 max-w-[120px] object-contain mx-auto bg-white/85 rounded px-1" /> : <div className="h-7 w-28 border-b border-amber-500/60 mx-auto" />}
          <span className="font-bold text-amber-300 block text-xs mt-1">{data.signatory1Name || L.signatoryName}</span>
          <span className="text-[10px] text-amber-500">{data.signatory1Title || L.authorizedSignatory}</span>
        </div>

        <div className="flex flex-col items-center">
          <div className="w-14 h-14 rounded-full border-2 border-amber-400 bg-amber-500/10 flex items-center justify-center">
            <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
          </div>
          <span className="text-[8px] font-mono text-amber-500 mt-1">{data.certificateId || 'HONOR-2026'}</span>
          <span className="text-[9px] text-amber-400">{L.date}: {data.issueDate || L.issued}</span>
        </div>

        <div className="text-center w-44">
          {data.signatory2Signature ? <img src={data.signatory2Signature} alt="Sign" className="h-8 max-w-[120px] object-contain mx-auto bg-white/85 rounded px-1" /> : <div className="h-7 w-28 border-b border-amber-500/60 mx-auto" />}
          <span className="font-bold text-amber-300 block text-xs mt-1">{data.signatory2Name || L.signatoryName}</span>
          <span className="text-[10px] text-amber-500">{data.signatory2Title || L.authorizedSignatory}</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // SUB-LAYOUT: BOTANICAL IVY (Creative / Arts / Wellness Natural Watercolor Frame)
  // =========================================================================
  const renderBotanicalLayout = () => (
    <div className="relative h-full w-full p-10 flex flex-col justify-between bg-amber-50/40 text-emerald-950 border-4 border-emerald-800 select-none">
      <div className="absolute inset-3 border border-emerald-700/40 pointer-events-none" />

      {/* Corner leaf icons */}
      <Leaf className="absolute top-4 left-4 w-7 h-7 text-emerald-700/60 transform -rotate-45" />
      <Leaf className="absolute top-4 right-4 w-7 h-7 text-emerald-700/60 transform rotate-45" />
      <Leaf className="absolute bottom-4 left-4 w-7 h-7 text-emerald-700/60 transform rotate-45" />
      <Leaf className="absolute bottom-4 right-4 w-7 h-7 text-emerald-700/60 transform -rotate-45" />

      <div className="text-center pt-2">
        <h3 className="text-xs font-serif uppercase tracking-[0.25em] text-emerald-800 font-semibold">
          {(data.organization || data.organizationName) || L.organization}
        </h3>
        <h1 className="text-3xl font-serif italic text-emerald-900 mt-1">
          {data.title || L.title}
        </h1>
      </div>

      <div className="text-center my-auto py-2">
        <span className="text-xs text-emerald-700 italic block mb-1 font-serif">{L.graciouslyPresented}</span>
        <h2 className="text-4xl font-serif font-bold tracking-tight text-emerald-950 pb-2 inline-block px-10 border-b border-emerald-600 break-words [overflow-wrap:anywhere] max-w-full" style={{ fontSize: recipientFontSize }}>
          {data.recipientName || L.recipientName}
        </h2>
        <p className="max-w-xl mx-auto text-xs text-emerald-800 mt-3 leading-relaxed font-serif">
          {certDescription || L.description}
        </p>
      </div>

      <div className="flex items-end justify-between px-6 pb-2 text-xs font-serif">
        <div className="text-center w-44">
          {data.signatory1Signature ? <img src={data.signatory1Signature} alt="Sign" className="h-8 max-w-[120px] object-contain mx-auto bg-white/85 rounded px-1" /> : <div className="h-6 w-28 border-b border-emerald-600 mx-auto" />}
          <span className="font-bold text-emerald-900 block text-xs mt-1">{data.signatory1Name || L.signatoryName}</span>
          <span className="text-[10px] text-emerald-700">{data.signatory1Title || L.authorizedSignatory}</span>
        </div>

        {renderSeal()}

        <div className="text-center w-44">
          {data.signatory2Signature ? <img src={data.signatory2Signature} alt="Sign" className="h-8 max-w-[120px] object-contain mx-auto bg-white/85 rounded px-1" /> : <div className="h-6 w-28 border-b border-emerald-600 mx-auto" />}
          <span className="font-bold text-emerald-900 block text-xs mt-1">{data.signatory2Name || L.signatoryName}</span>
          <span className="text-[10px] text-emerald-700">{data.signatory2Title || L.authorizedSignatory}</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // SUB-LAYOUT: SPORTS CHAMPIONSHIP (Athletic Laurel Trophy & Racing Stripes)
  // =========================================================================
  const renderSportsLayout = () => (
    <div className="relative h-full w-full p-10 flex flex-col justify-between bg-slate-950 text-white border-8 border-amber-500 overflow-hidden select-none">
      {/* Speed slashes in background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-15"
        style={{
          backgroundImage: `repeating-linear-gradient(-45deg, #f59e0b, #f59e0b 12px, transparent 12px, transparent 36px)`
        }}
      />

      <div className="text-center pt-2 z-10">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Trophy className="w-8 h-8 text-amber-400" />
        </div>
        <h3 className="text-xs font-black uppercase tracking-widest text-amber-400">
          {(data.organization || data.organizationName) || L.organization}
        </h3>
        <h1 className="text-3xl font-black uppercase tracking-wider text-white mt-1">
          {data.title || L.title}
        </h1>
      </div>

      <div className="text-center my-auto py-2 z-10">
        <span className="text-xs text-amber-300 uppercase tracking-widest font-bold block mb-1">
          {L.awardedAthlete}
        </span>
        <h2 className="text-4xl font-black tracking-wider text-amber-400 uppercase pb-2 inline-block px-10 border-b-4 border-amber-500 break-words [overflow-wrap:anywhere] max-w-full" style={{ fontSize: recipientFontSize }}>
          {data.recipientName || L.recipientName}
        </h2>
        <p className="max-w-xl mx-auto text-xs text-slate-300 mt-3 leading-relaxed font-sans">
          {certDescription || L.description}
        </p>
      </div>

      <div className="flex items-end justify-between px-6 pb-2 text-xs font-mono z-10">
        <div className="text-center w-44">
          {data.signatory1Signature ? <img src={data.signatory1Signature} alt="Sign" className="h-8 max-w-[120px] object-contain mx-auto bg-white/85 rounded px-1" /> : <div className="h-6 w-28 border-b border-amber-400 mx-auto" />}
          <span className="font-bold text-white block text-xs mt-1">{data.signatory1Name || L.signatoryName}</span>
          <span className="text-[10px] text-slate-400">{data.signatory1Title || L.authorizedSignatory}</span>
        </div>

        <div className="flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-slate-950 flex flex-col items-center justify-center font-black shadow-lg">
            <Award className="w-5 h-5 mb-0.5 text-slate-950" />
            <span className="text-[8px] tracking-widest">{L.gold}</span>
          </div>
          <span className="text-[9px] text-slate-400 mt-1 font-mono">{L.record} {L.id}: {data.certificateId || 'ATH-2026'}</span>
          <span className="text-[9px] text-slate-300">{L.date}: {data.issueDate || L.issued}</span>
        </div>

        <div className="text-center w-44">
          {data.signatory2Signature ? <img src={data.signatory2Signature} alt="Sign" className="h-8 max-w-[120px] object-contain mx-auto bg-white/85 rounded px-1" /> : <div className="h-6 w-28 border-b border-amber-400 mx-auto" />}
          <span className="font-bold text-white block text-xs mt-1">{data.signatory2Name || L.signatoryName}</span>
          <span className="text-[10px] text-slate-400">{data.signatory2Title || L.authorizedSignatory}</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // SUB-LAYOUT: MINIMALIST MONOLINE (Contemporary Gallery & Studio Aesthetic)
  // =========================================================================
  const renderMinimalistLayout = () => (
    <div className="relative h-full w-full p-12 flex flex-col justify-between bg-white text-slate-900 border border-slate-300 select-none font-sans">
      <div className="flex items-center justify-between border-b border-slate-900 pb-3">
        <span className="font-mono text-xs font-bold text-slate-900 tracking-widest">
          {(data.organization || data.organizationName) || L.organization}
        </span>
        <span className="font-mono text-xs text-slate-400">{L.credentialArchive}</span>
      </div>

      <div className="my-auto py-4">
        <h1 className="text-2xl font-light tracking-[0.2em] text-slate-900 uppercase">
          {data.title || L.title}
        </h1>
        <div className="mt-8">
          <span className="text-xs text-slate-400 block mb-1">{L.conferredUponShort}</span>
          <h2 className="text-4xl font-bold tracking-tight text-slate-950 break-words [overflow-wrap:anywhere] max-w-full" style={{ fontSize: recipientFontSize }}>
            {data.recipientName || L.recipientName}
          </h2>
          <p className="max-w-lg text-xs text-slate-500 mt-4 leading-relaxed">
            {certDescription || L.description}
          </p>
        </div>
      </div>

      <div className="flex items-end justify-between border-t border-slate-200 pt-4 text-xs font-mono">
        <div className="space-y-1">
          {data.signatory1Signature && <img src={data.signatory1Signature} alt="Sign" className="h-8 max-w-[120px] object-contain" />}
          <span className="text-slate-400 block text-[10px]">{L.signature1}</span>
          <span className="font-bold text-slate-900 block">{data.signatory1Name || L.signatoryName}</span>
          <span className="text-slate-500 block text-[10px]">{data.signatory1Title || L.authorizedSignatory}</span>
        </div>

        <div className="text-center">
          <div className="w-12 h-12 rounded-full border border-slate-900 flex items-center justify-center text-[8px] font-bold">
            {L.seal}
          </div>
          <span className="text-[9px] text-slate-400 mt-1 block">{L.id}: {data.certificateId || 'CERT-001'}</span>
          <span className="text-[9px] text-slate-500 block">{L.date}: {data.issueDate || L.issued}</span>
        </div>

        <div className="space-y-1 text-right">
          {data.signatory2Signature && <img src={data.signatory2Signature} alt="Sign" className="h-8 max-w-[120px] object-contain ml-auto" />}
          <span className="text-slate-400 block text-[10px]">{L.signature2}</span>
          <span className="font-bold text-slate-900 block">{data.signatory2Name || L.signatoryName}</span>
          <span className="text-slate-500 block text-[10px]">{data.signatory2Title || L.authorizedSignatory}</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // SUB-LAYOUT: CLASSIC ROYAL (Traditional Ornate Guilloche Frame)
  // =========================================================================
  const renderClassicRoyalLayout = () => (
    <div
      className="relative h-full w-full p-12 flex flex-col justify-between select-none border-12"
      style={{
        borderColor: primaryColor,
        borderStyle: 'double',
        backgroundColor: backgroundColor,
      }}
    >
      {/* Inner Decorative Border Frame */}
      <div
        className="absolute inset-3 border-2 pointer-events-none"
        style={{ borderColor: primaryColor }}
      />

      {/* Corner Ornaments */}
      <div className="absolute top-4 left-4 w-7 h-7 border-t-2 border-l-2" style={{ borderColor: primaryColor }} />
      <div className="absolute top-4 right-4 w-7 h-7 border-t-2 border-r-2" style={{ borderColor: primaryColor }} />
 <div className="absolute bottom-4 left-4 w-7 h-7 border-b-2 border-l-2" style={{ borderColor: primaryColor}} />
 <div className="absolute bottom-4 right-4 w-7 h-7 border-b-2 border-r-2" style={{ borderColor: primaryColor}} />

      {/* Top Certificate Header */}
 <div className="text-center pt-2">
 <div className="flex items-center justify-center gap-2 mb-2">
 <Award className="w-8 h-8" style={{ color: primaryColor}} />
        </div>
 <h3 className="text-xs font-bold uppercase tracking-[0.25em]" style={{ color: primaryColor}}>
          {(data.organization || data.organizationName) || L.organization}
        </h3>
 <h1 className={`text-3xl ${getHeadingFont()} font-bold text-slate-900 mt-2 tracking-wide uppercase`}>
          {data.title || L.title}
        </h1>
 <p className="text-xs italic text-slate-500 mt-1">
          {L.acknowledgmentPresented}
        </p>
      </div>

      {/* Recipient Full Name */}
 <div className="text-center my-auto py-2">
        <h2
 className={`text-4xl ${getRecipientFont()} font-bold tracking-tight pb-2 inline-block border-b-2 px-12 break-words [overflow-wrap:anywhere] max-w-full`}
          style={{ color: secondaryColor, borderColor: primaryColor, fontSize: recipientFontSize }}
        >
          {data.recipientName || L.recipientName}
        </h2>
 <p className="max-w-xl mx-auto text-xs text-slate-600 mt-4 leading-relaxed font-sans">
          {certDescription || L.description}
        </p>
      </div>

      {/* Bottom Signatories and Verification */}
 <div className="flex items-end justify-between px-6 pb-2 text-xs">
        {/* {bn ? 'স্বাক্ষরকারী ১' : 'Signatory 1'} */}
 <div className="text-center w-48">
          {data.signatory1Signature ? (
 <img src={data.signatory1Signature} alt="Signature 1" className="h-10 max-w-[130px] object-contain mx-auto" />
          ) : (
 <div className="h-9 w-32 border-b border-slate-400 mx-auto" />
          )}
 <div className="border-t border-slate-400 pt-1 mt-1">
 <span className="font-bold text-slate-800 block text-xs">{data.signatory1Name || L.signatoryName}</span>
 <span className="text-[10px] text-slate-500">{data.signatory1Title || L.authorizedSignatory}</span>
          </div>
        </div>

        {/* Central Seal / Badge */}
        {renderSeal()}

        {/* {bn ? 'স্বাক্ষরকারী ২' : 'Signatory 2'} */}
 <div className="text-center w-48">
          {data.signatory2Signature ? (
 <img src={data.signatory2Signature} alt="Signature 2" className="h-10 max-w-[130px] object-contain mx-auto" />
          ) : (
 <div className="h-9 w-32 border-b border-slate-400 mx-auto" />
          )}
 <div className="border-t border-slate-400 pt-1 mt-1">
 <span className="font-bold text-slate-800 block text-xs">{data.signatory2Name || L.signatoryName}</span>
 <span className="text-[10px] text-slate-500">{data.signatory2Title || L.authorizedSignatory}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
 <div className="flex-1 min-h-0 flex flex-col lg:flex-row h-full overflow-hidden">
      {/* Mobile editor/preview toggle */}
      <div className="no-print lg:hidden flex items-center justify-center gap-1 p-2">
        {(['editor', 'preview'] as const).map((v) => (
          <button key={v} type="button" aria-pressed={mobileView === v} onClick={() => setMobileView(v)}
            className={`px-4 py-2 min-h-[40px] rounded-md text-xs font-bold ${mobileView === v ? 'rg-btn-primary' : 'rg-icon-btn'}`}>
            {v === 'editor' ? (bn ? 'ফর্ম এডিটর' : 'Form Editor') : (bn ? 'লাইভ প্রিভিউ' : 'Live Preview')}
          </button>
        ))}
      </div>

      {/* Left Controls Sidebar (Hidden during print) */}
 <div className={`no-print w-full lg:w-[420px] flex-1 min-h-0 lg:flex-none overflow-y-auto p-4 sm:p-6 space-y-4 text-xs ${mobileView === 'preview' ? 'hidden lg:block' : 'block'}`}>

 <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[var(--rg-surface-2)]">
          <div>
 <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
 <Award className="w-4 h-4 text-gray-500" />
              <span>{t.certificate.title}</span>
            </h3>
 <p className="text-slate-500">{t.certificate.subtitle}</p>
          </div>

 <div className="flex items-center gap-2">
            {onOpenTemplates && (
              <button
                type="button"
                onClick={onOpenTemplates}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white rg-btn-primary shadow-xs transition"
              >
 <Sparkles className="w-3.5 h-3.5 text-gray-300" />
                <span>{bn ? `${CERTIFICATE_TEMPLATES.length}টি টেমপ্লেট` : `${CERTIFICATE_TEMPLATES.length} Templates`}</span>
              </button>
            )}

            <button
              onClick={() => {
                const differs = JSON.stringify(data) !== JSON.stringify(INITIAL_CERTIFICATE_DATA);
                if (!differs || window.confirm(bn ? 'নমুনা তথ্য বসালে আপনার বর্তমান সার্টিফিকেটের তথ্য মুছে যাবে। চালিয়ে যাবেন?' : 'Loading the sample will replace your current certificate details. Continue?')) onChange(INITIAL_CERTIFICATE_DATA);
              }}
 className="p-1.5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-[var(--rg-hover-solid)] dark:hover:bg-slate-800 rounded-lg transition"
              title={t.actions.loadSample}
            >
 <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

 <div className="rg-card rounded-lg p-4">
          <DocumentLanguageToggle uiLang={lang} value={outLang}
            onChange={(l) => onChange({ ...data, outputLanguage: l })}
            labelEn="Certificate Language / সার্টিফিকেটের ভাষা" labelBn="সার্টিফিকেটের ভাষা / Certificate Language" />
        </div>

        {/* Design Architecture Selector */}
 <div className="space-y-1.5 p-3 rounded-xl bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/60 border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]">
 <label className="font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
 <span className="flex items-center gap-1.5">
 <Layers className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
              <span>{bn ? 'ডিজাইন লেআউটের ধরন' : 'Design Layout Architecture'}</span>
            </span>
 <span className="text-[10px] text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] font-mono font-semibold">
              {effectiveLayoutType}
            </span>
          </label>
 <div className="grid grid-cols-2 gap-1.5 pt-1">
            {[
              { id: 'classic-royal', label: 'Classic Royal Guilloche', labelBn: 'ক্লাসিক রাজকীয়' },
              { id: 'modern-bauhaus', label: 'Modern Bauhaus Split', labelBn: 'আধুনিক ভাগ করা' },
              { id: 'corporate-sash', label: 'Corporate Corner Sash', labelBn: 'কর্পোরেট কোণা' },
              { id: 'cyber-matrix', label: 'Cyber Tech Matrix', labelBn: 'সাইবার টেক' },
              { id: 'art-deco', label: '1920s Art Deco Gatsby', labelBn: 'আর্ট ডেকো' },
              { id: 'botanical-ivy', label: 'Botanical Leaf Frame', labelBn: 'পাতার ফ্রেম' },
              { id: 'sports-championship', label: 'Athletic Championship', labelBn: 'ক্রীড়া চ্যাম্পিয়নশিপ' },
              { id: 'minimalist-monoline', label: 'Minimalist Monoline', labelBn: 'সাধারণ এক লাইন' },
            ].map((arch) => (
              <button
                key={arch.id}
                type="button"
                onClick={() => onChange({ ...data, layoutType: arch.id as CertificateLayoutType })}
 className={`px-2 py-1.5 rounded-lg text-left text-[11px] font-medium border transition ${
                  effectiveLayoutType === arch.id
                    ? 'border-[var(--rg-accent)] bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] font-bold shadow-2xs ring-1 ring-[var(--rg-accent)]'
                    : 'border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] bg-white dark:bg-[var(--rg-surface)] text-slate-700 dark:text-slate-300 hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800'
                }`}
              >
                {bn ? arch.labelBn : arch.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Style Palette Swatches */}
 <div className="space-y-2">
 <div className="flex items-center justify-between">
 <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
 <Palette className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
              <span>{bn ? 'রঙের থিম' : 'Color Themes'}</span>
            </label>
            {onOpenTemplates && (
              <button
                type="button"
                onClick={onOpenTemplates}
 className="text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] font-semibold hover:underline"
              >
                {bn ? `সব ${CERTIFICATE_TEMPLATES.length}টি দেখুন` : `Browse all ${CERTIFICATE_TEMPLATES.length}`}
              </button>
            )}
          </div>

 <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'gold-classic', label: 'Gold Classic', labelBn: 'সোনালি ক্লাসিক', p: '#b45309', s: '#78350f', a: '#fef3c7', b: '#fcfbf7' },
              { id: 'navy-ivy', label: 'Navy Ivy League', labelBn: 'নেভি নীল', p: '#1e3a8a', s: '#172554', a: '#eff6ff', b: '#ffffff' },
              { id: 'emerald-modern', label: 'Emerald Modern', labelBn: 'সবুজ আধুনিক', p: '#047857', s: '#064e3b', a: '#ecfdf5', b: '#f9fdfa' },
              { id: 'burgundy-royal', label: 'Royal Burgundy', labelBn: 'রাজকীয় লাল', p: '#831843', s: '#500724', a: '#fdf2f8', b: '#fcfafc' },
              { id: 'midnight-onyx', label: 'Midnight Onyx', labelBn: 'মাঝরাত কালো', p: '#09090b', s: '#d97706', a: '#fef3c7', b: '#fafafa' },
              { id: 'sapphire-executive', label: 'Sapphire Tech', labelBn: 'নীল টেক', p: '#0284c7', s: '#0369a1', a: '#e0f2fe', b: '#ffffff' },
            ].map((preset) => (
              <button
                key={preset.id}
                onClick={() => onChange({
                  ...data,
                  primaryColor: preset.p,
                  secondaryColor: preset.s,
                  accentColor: preset.a,
                  backgroundColor: preset.b
                })}
 className={`flex items-center gap-2 p-2 rounded-lg border text-left transition ${
                  data.primaryColor === preset.p
                    ? 'border-[var(--rg-accent)] bg-[var(--rg-accent-soft)]/50 dark:bg-[var(--rg-accent-soft)] font-semibold ring-1 ring-[var(--rg-accent)]'
                    : 'border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800'
                }`}
              >
 <span className="w-3.5 h-3.5 rounded-full shrink-0 shadow-xs" style={{ backgroundColor: preset.p}} />
 <span className="truncate">{bn ? preset.labelBn : preset.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Inputs */}
 <div className="space-y-3">
          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              {lang === 'bn' ? 'যাকে সার্টিফিকেট দেবেন তার নাম' : 'Recipient Name'}
            </label>
            <input
              type="text"
              value={data.recipientName}
              onChange={(e) => onChange({ ...data, recipientName: e.target.value })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white font-bold"
            />
          </div>

          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              {lang === 'bn' ? 'সার্টিফিকেটের শিরোনাম' : 'Certificate Title'}
            </label>
            <input
              type="text"
              value={data.title}
              onChange={(e) => onChange({ ...data, title: e.target.value })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white font-semibold"
            />
          </div>

          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              {lang === 'bn' ? 'প্রতিষ্ঠানের নাম (স্কুল/কলেজ/মাদ্রাসা/NGO)' : 'Institute Name (School/College/Madrasa/NGO)'}
            </label>
            <input
              type="text"
              value={data.organization ?? data.organizationName ?? ''}
              placeholder={bn ? 'যেমন: মিরপুর সরকারি উচ্চ বিদ্যালয়, ঢাকা' : 'e.g. Mirpur Govt. High School, Dhaka'}
              onChange={(e) => onChange({ ...data, organization: e.target.value, organizationName: e.target.value })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              {lang === 'bn' ? 'কী জন্য সার্টিফিকেট — লেখা' : 'Wording — what it is for'}
            </label>
            <textarea
              rows={3}
              value={data.description}
              onChange={(e) => onChange({ ...data, description: e.target.value })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white leading-relaxed"
            />
          </div>

 <div className="grid grid-cols-2 gap-2">
            <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{lang === 'bn' ? 'তারিখ' : 'Date'}</label>
              <input
                type="text"
                value={data.issueDate}
                onChange={(e) => onChange({ ...data, issueDate: e.target.value })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg"
              />
            </div>
            <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{lang === 'bn' ? 'সার্টিফিকেট নং' : 'Certificate No.'}</label>
              <input
                type="text"
                value={data.certificateId}
                onChange={(e) => onChange({ ...data, certificateId: e.target.value })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg font-mono"
              />
            </div>
          </div>
        </div>


        {/* Bangladesh fields + ready wording */}
 <div className="space-y-3 p-3 rounded-xl bg-green-50/70 dark:bg-green-950/30 border border-green-200 dark:border-green-800/60">
          <div>
 <span className="font-bold text-green-900 dark:text-green-200 block">🇧🇩 {lang === 'bn' ? 'বাংলাদেশি তথ্য' : 'Bangladesh Info'}</span>
 <span className="text-[11px] text-green-700 dark:text-[#4dab9a]">{lang === 'bn' ? 'শ্রেণি, রোল, সেশন ও স্থান সার্টিফিকেটে নামের নিচে দেখাবে। প্রিন্টের পর অধ্যক্ষ/প্রধান শিক্ষকের স্বাক্ষর ও সিল দিন।' : 'Class, roll, session and position show under the name. After printing, add principal/head teacher signature and seal.'}</span>
          </div>
 <div className="grid grid-cols-2 gap-2">
            {([
              ['recipientClass', lang === 'bn' ? 'শ্রেণি' : 'Class', bn ? 'দশম শ্রেণি / HSC ২য় বর্ষ' : 'Class 10 / HSC 2nd Year'],
              ['roll', lang === 'bn' ? 'রোল' : 'Roll', bn ? 'রোল ০৫' : 'Roll 05'],
              ['session', lang === 'bn' ? 'সেশন' : 'Session', bn ? 'শিক্ষাবর্ষ ২০২৫-২৬' : 'Session 2025-26'],
              ['position', lang === 'bn' ? 'স্থান / ফলাফল' : 'Position / Result', bn ? 'প্রথম স্থান / GPA 5.00' : 'First Position / GPA 5.00'],
            ] as const).map(([field, label, ph]) => (
              <div key={field}>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{label}</label>
                <input type="text" value={data[field] || ''} placeholder={ph}
                  onChange={(e) => onChange({ ...data, [field]: e.target.value })}
 className="w-full px-3 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg" />
              </div>
            ))}
          </div>
 <span className="font-bold text-slate-700 dark:text-slate-300 block">{lang === 'bn' ? 'তৈরি লেখা — এক ট্যাপে বসান:' : 'Ready wording — tap to use:'}</span>
 <div className="flex flex-wrap gap-1.5">
            {CERT_WORDING.map((w) => (
              <button key={w.id} type="button"
                onClick={() => {
                  const differs = data.title !== w.title || data.description !== w.text;
                  const hasOwn = (data.title && data.title !== INITIAL_CERTIFICATE_DATA.title) || (data.description && data.description !== INITIAL_CERTIFICATE_DATA.description);
                  if (!differs || !hasOwn || window.confirm(bn ? 'তৈরি লেখা বসালে আপনার শিরোনাম ও লেখা বদলে যাবে। চালিয়ে যাবেন?' : 'This ready wording will replace your title and text. Continue?')) onChange({ ...data, title: w.title, description: w.text, outputLanguage: w.lang });
                }}
 className="px-3 py-2 min-h-[40px] rounded-md font-bold bg-white dark:bg-[var(--rg-surface)] text-green-700 dark:text-green-300 border border-green-300 dark:border-green-700 transition">
                {bn ? w.labelBn : w.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Signatures Configuration */}
 <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-[var(--rg-surface-2)]">
 <span className="font-bold text-slate-800 dark:text-slate-200 block">
            {bn ? 'অনুমোদিত স্বাক্ষরকারী' : 'Authorized Signatories'}
          </span>

          {/* Signer 1 */}
 <div className="p-3 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/50 rounded-xl space-y-2 border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]">
 <div className="flex justify-between items-center">
 <span className="font-semibold">{bn ? 'স্বাক্ষরকারী ১' : 'Signatory 1'}</span>
              <button
                type="button"
                onClick={() => onOpenSignature('sign1')}
 className="flex items-center gap-1 text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] hover:underline text-[11px]"
              >
 <PenTool className="w-3 h-3" />
                <span>{bn ? 'স্বাক্ষর আঁকুন / আপলোড করুন' : 'Draw / Upload Signature'}</span>
              </button>
            </div>
            <input
              type="text"
              placeholder={bn ? 'স্বাক্ষরকারীর নাম' : 'Signer Name'}
              value={data.signatory1Name}
              onChange={(e) => onChange({ ...data, signatory1Name: e.target.value })}
 className="w-full px-2.5 py-1 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
            />
            <input
              type="text"
              placeholder={bn ? 'যেমন: অধ্যক্ষ (সিলসহ) / প্রধান শিক্ষক' : 'e.g. Principal (with seal) / Head Teacher'}
              value={data.signatory1Title}
              onChange={(e) => onChange({ ...data, signatory1Title: e.target.value })}
 className="w-full px-2.5 py-1 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
            />
          </div>

          {/* Signer 2 */}
 <div className="p-3 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/50 rounded-xl space-y-2 border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]">
 <div className="flex justify-between items-center">
 <span className="font-semibold">{bn ? 'স্বাক্ষরকারী ২' : 'Signatory 2'}</span>
              <button
                type="button"
                onClick={() => onOpenSignature('sign2')}
 className="flex items-center gap-1 text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] hover:underline text-[11px]"
              >
 <PenTool className="w-3 h-3" />
                <span>{bn ? 'স্বাক্ষর আঁকুন / আপলোড করুন' : 'Draw / Upload Signature'}</span>
              </button>
            </div>
            <input
              type="text"
              placeholder={bn ? 'স্বাক্ষরকারীর নাম' : 'Signer Name'}
              value={data.signatory2Name}
              onChange={(e) => onChange({ ...data, signatory2Name: e.target.value })}
 className="w-full px-2.5 py-1 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
            />
            <input
              type="text"
              placeholder={bn ? 'যেমন: শ্রেণি শিক্ষক / আহ্বায়ক' : 'e.g. Class Teacher / Convener'}
              value={data.signatory2Title}
              onChange={(e) => onChange({ ...data, signatory2Title: e.target.value })}
 className="w-full px-2.5 py-1 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
            />
          </div>
        </div>

      </div>

      {/* Right Canvas / Preview Area */}
 <div className={`rg-preview-stage print-preview flex-1 min-h-[320px] lg:min-h-0 flex-col h-full overflow-hidden ${mobileView === 'editor' ? 'hidden lg:flex' : 'flex'}`}>

        {/* Top Floating Viewport Toolbar (Hidden during print) */}
 <div className="no-print p-3 bg-white/90 dark:bg-[var(--rg-surface)]/90 border-b border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] flex flex-wrap items-center justify-between gap-3 z-10 text-xs">

 <div className="flex items-center gap-2">
 <span className="font-mono text-slate-500 font-semibold">{bn ? 'A4 আনুভূমিক' : 'A4 Landscape'}</span>
 <span className="text-slate-300 dark:text-slate-700">•</span>
 <span className="text-slate-500">Auto-Scale: {Math.round(zoom * 100)}%</span>
          </div>

 <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setZoom((z) => Math.max(0.3, z - 0.05))}
 className="p-1.5 rounded-lg bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] hover:bg-[var(--rg-border)] text-slate-700 dark:text-slate-200"
              title={bn ? 'ছোট করুন' : 'Zoom Out'}
            >
 <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(1.2, z + 0.05))}
 className="p-1.5 rounded-lg bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] hover:bg-[var(--rg-border)] text-slate-700 dark:text-slate-200"
              title={bn ? 'বড় করুন' : 'Zoom In'}
            >
 <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleFitScreen}
 className="px-2 py-1 rounded-lg bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] hover:bg-[var(--rg-border)] text-slate-700 dark:text-slate-200 font-medium flex items-center gap-1"
              title={bn ? 'স্ক্রিনের প্রস্থে ফিট করুন' : 'Fit to Screen width'}
            >
 <Maximize2 className="w-3.5 h-3.5" />
              <span>{bn ? 'ফিট' : 'Fit'}</span>
            </button>
            <button
              onClick={() => setZoom(1.0)}
 className="px-2 py-1 rounded-lg bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] hover:bg-[var(--rg-border)] text-slate-700 dark:text-slate-200 font-medium text-[11px]"
              title="100% Actual Scale"
            >
              100%
            </button>

 <span className="text-slate-300 dark:text-slate-700">|</span>

            {/* Export PNG */}
            <button
              id="btn-certificate-export-png"
              onClick={handleDownloadPNG}
              disabled={isExporting !== null}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] hover:bg-[var(--rg-accent-soft)] dark:hover:bg-[var(--rg-surface-2)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] border border-[var(--rg-border)] dark:border-[var(--rg-border)] transition disabled:opacity-50 cursor-pointer"
              title={bn ? 'PNG ছবি ডাউনলোড করুন' : 'Download High-Res PNG'}
            >
 {isExporting === 'png' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
              <span>PNG</span>
            </button>

            {/* Export PDF */}
            <button
              id="btn-certificate-export-pdf"
              onClick={handleDownloadPDF}
              disabled={isExporting !== null}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-[#0f7b6c] hover:bg-[#0b5f54] text-white shadow-xs transition disabled:opacity-50 cursor-pointer"
              title={bn ? 'PDF ডাউনলোড করুন' : 'Download Vector PDF'}
            >
 {isExporting === 'pdf' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>PDF</span>
            </button>

            {/* Print Button */}
            <button
              id="btn-certificate-print"
              onClick={handlePrint}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] hover:bg-[var(--rg-border)] dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-[var(--rg-border-strong)] dark:border-[var(--rg-border-strong)] transition cursor-pointer"
              title={bn ? 'সার্টিফিকেট প্রিন্ট করুন' : 'Print Certificate'}
            >
 <Printer className="w-3.5 h-3.5" />
              <span>{t.actions.print}</span>
            </button>
          </div>
        </div>

        {/* Certificate Display Canvas */}
        <div
          ref={containerRef}
 className="flex-1 min-h-[280px] overflow-auto p-4 sm:p-8 flex items-center justify-center certificate-print-wrapper"
        >
          <div
 className="certificate-outer-wrapper transition-transform duration-150 origin-center shadow-sm rounded-sm"
            style={{ transform: `scale(${zoom})` }}
          >
            {/* {bn ? 'A4 আনুভূমিক' : 'A4 Landscape'} Document Box: 297mm x 210mm (at screen ratio: 842px x 595px) */}
            <div
              ref={certificateCardRef}
              id="certificate-print-node"
 className="certificate-print-box print-document relative w-[842px] h-[595px] text-slate-900 select-none overflow-hidden"
              style={{
                boxSizing: 'border-box',
                backgroundColor: backgroundColor,
                fontFamily: outLang === 'bn' ? "'Hind Siliguri', sans-serif" : undefined,
              }}
            >
              {/* Conditional Layout Architectures */}
              {effectiveLayoutType === 'modern-bauhaus' && renderBauhausLayout()}
              {effectiveLayoutType === 'corporate-sash' && renderCorporateSashLayout()}
              {effectiveLayoutType === 'cyber-matrix' && renderCyberMatrixLayout()}
              {effectiveLayoutType === 'art-deco' && renderArtDecoLayout()}
              {effectiveLayoutType === 'botanical-ivy' && renderBotanicalLayout()}
              {effectiveLayoutType === 'sports-championship' && renderSportsLayout()}
              {effectiveLayoutType === 'minimalist-monoline' && renderMinimalistLayout()}
              {effectiveLayoutType === 'classic-royal' && renderClassicRoyalLayout()}
              {effectiveLayoutType === 'academic-diploma' && renderClassicRoyalLayout()}
              {effectiveLayoutType === 'youth-achievement' && renderCorporateSashLayout()}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
