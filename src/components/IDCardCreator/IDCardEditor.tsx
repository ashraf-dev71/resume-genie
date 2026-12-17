import React, { useRef } from 'react';
import { ID_CARD_TEMPLATES } from '../../data/idCardTemplates';
import { 
  CreditCard, 
  Upload, 
  PenTool, 
  RotateCcw, 
  Palette, 
  ShieldCheck, 
  QrCode, 
  Layout, 
  User,
  Crop,
  Trash2,
  Sparkles,
  Barcode,
  Building,
  GraduationCap,
  Calendar,
  Phone,
  Mail,
  MapPin,
  HeartPulse,
  Layers
} from 'lucide-react';
import { StudentIDData, Language, IDCardLayout, IDCardTheme, IDCardDesignType } from '../../types';
import { TRANSLATIONS } from '../../data/i18n';
import { processUploadedImage } from '../../utils/helpers';
import { INITIAL_STUDENT_ID_DATA } from '../../data/initialData';
import { BANGLADESHI_UNIVERSITIES, BANGLADESHI_COLLEGES } from '../../data/bangladeshiData';
import { DocumentLanguageToggle } from '../DocumentLanguageToggle';

interface IDCardEditorProps {
  data: StudentIDData;
  onChange: (updated: StudentIDData) => void;
  onOpenCrop: (imageSrc: string) => void;
  onOpenSignature: () => void;
  onOpenTemplates?: () => void;
  lang: Language;
}

export const IDCardEditor: React.FC<IDCardEditorProps> = ({
  data,
  onChange,
  onOpenCrop,
  onOpenSignature,
  onOpenTemplates,
  lang,
}) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const bn = lang === 'bn';
  const outLang: Language = data.outputLanguage === 'bn' ? 'bn' : 'en';
  const photoInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processUploadedImage(file, 500, 600);
      onChange({ ...data, studentPhotoUrl: dataUrl });
    } catch (err) {
      console.error('Failed to upload photo:', err);
    } finally {
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processUploadedImage(file, 300, 300);
      onChange({ ...data, instituteLogoUrl: dataUrl });
    } catch (err) {
      console.error('Failed to upload logo:', err);
    } finally {
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const generateRandomBarcode = () => {
    const randomNum = Math.floor(100000000000 + Math.random() * 900000000000).toString();
    onChange({ ...data, barcodeNumber: randomNum });
  };

  // BD fields are stored separately; the renderer DERIVES display lines from
  // them. Never overwrite generic department/program/batch/emergency here —
  // that destroyed the user's own text irreversibly when BD fields cleared.
  const setBd = (patch: Partial<StudentIDData>) => onChange({ ...data, ...patch });
  const bdField = (labelEn: string, labelBn: string, field: keyof StudentIDData, ph: string) => (
    <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{lang === 'bn' ? labelBn : labelEn}</label>
      <input type="text" value={(data[field] as string) || ''} placeholder={ph}
        onChange={(e) => setBd({ [field]: e.target.value } as Partial<StudentIDData>)}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:outline-none" />
    </div>
  );

  const themePresets: { id: IDCardTheme; name: string; nameBn: string; primary: string; secondary: string }[] = [
    { id: 'university-blue', name: 'University Blue', nameBn: 'বিশ্ববিদ্যালয় নীল', primary: '#1e3a8a', secondary: '#0284c7' },
    { id: 'tech-emerald', name: 'Tech Emerald', nameBn: 'টেক সবুজ', primary: '#047857', secondary: '#10b981' },
    { id: 'crimson-academy', name: 'Crimson Academy', nameBn: 'গাঢ় লাল', primary: '#831843', secondary: '#be123c' },
    { id: 'midnight-gold', name: 'Midnight Onyx', nameBn: 'মাঝরাত কালো-সোনালি', primary: '#18181b', secondary: '#d97706' },
    { id: 'medical-cyan', name: 'Medical Cyan', nameBn: 'চিকিৎসা আকাশি', primary: '#0e7490', secondary: '#06b6d4' },
    { id: 'cyber-slate', name: 'Cyber Slate', nameBn: 'সাইবার ধূসর', primary: '#334155', secondary: '#64748b' },
  ];

  return (
 <div className="no-print flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5 max-w-3xl mx-auto w-full">
      
      {/* Top Header Card */}
 <div className="flex flex-wrap items-center justify-between gap-3 p-4 rg-card rounded-lg">
        <div>
 <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
 <CreditCard className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{t.idCard.title}</span>
          </h3>
 <p className="text-xs text-slate-500 mt-0.5">{t.idCard.subtitle}</p>
        </div>

 <div className="flex items-center gap-2">
          {onOpenTemplates && (
            <button
              type="button"
              onClick={onOpenTemplates}
 className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-white rg-btn-primary shadow-xs transition"
            >
 <Sparkles className="w-3.5 h-3.5 text-gray-300" />
              <span>{bn ? `${ID_CARD_TEMPLATES.length}টি কার্ড টেমপ্লেট` : `${ID_CARD_TEMPLATES.length} Card Templates`}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const differs = JSON.stringify(data) !== JSON.stringify(INITIAL_STUDENT_ID_DATA);
              if (!differs || window.confirm(bn ? 'নমুনা তথ্য বসালে আপনার বর্তমান কার্ডের তথ্য মুছে যাবে। চালিয়ে যাবেন?' : 'Loading the sample will replace your current card details. Continue?')) onChange(INITIAL_STUDENT_ID_DATA);
            }}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] hover:bg-[var(--rg-border)] transition"
          >
 <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.actions.loadSample}</span>
          </button>
        </div>
      </div>

 <div className="rg-card rounded-lg p-4">
        <DocumentLanguageToggle uiLang={lang} value={outLang}
          onChange={(l) => onChange({ ...data, outputLanguage: l })}
          labelEn="ID Card Language / আইডি কার্ডের ভাষা" labelBn="আইডি কার্ডের ভাষা / ID Card Language" />
      </div>

      {/* 1. Orientation & Layout Format */}
 <div className="rg-card rounded-lg p-5 space-y-4">
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
 <Layout className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
            {bn ? 'কার্ড লেআউট ও দিক (CR80 মান)' : 'Card Layout & Orientation (CR80 Standard)'}
          </span>
 <span className="text-[11px] text-slate-400 font-mono">85.6 × 53.98 mm</span>
        </div>
        
 <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChange({ ...data, layout: 'vertical', designType: data.designType?.startsWith('horizontal-') ? 'standard-corporate' : data.designType })}
 className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl border text-xs font-bold transition ${
              data.layout === 'vertical'
                ? 'bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] border-[#b8912a] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] shadow-xs ring-2 ring-[var(--rg-accent)]/20'
                : 'border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] text-slate-600 dark:text-slate-400 hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800'
            }`}
          >
 <div className="w-4 h-6 border-2 border-current rounded-sm" />
            <span>{t.idCard.vertical}{bn ? '' : ' (Portrait)'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...data, layout: 'horizontal', designType: data.designType && !data.designType.startsWith('horizontal-') ? (data.designType === 'university-classic' ? 'horizontal-campus' : 'horizontal-dualcol') : data.designType })}
 className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl border text-xs font-bold transition ${
              data.layout === 'horizontal'
                ? 'bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] border-[#b8912a] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] shadow-xs ring-2 ring-[var(--rg-accent)]/20'
                : 'border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] text-slate-600 dark:text-slate-400 hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800'
            }`}
          >
 <div className="w-6 h-4 border-2 border-current rounded-sm" />
            <span>{t.idCard.horizontal}{bn ? '' : ' (Landscape)'}</span>
          </button>
        </div>

        {/* Design Layout Architecture (Structure Selector) */}
 <div className="pt-3 border-t border-slate-100 dark:border-[var(--rg-surface-2)] space-y-2">
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
 <Layers className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
              <span>{bn ? 'ডিজাইন লেআউটের ধরন' : 'Design Layout Archetype'}</span>
            </span>
 <span className="text-[10px] text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] font-mono font-semibold">
              {data.designType || (bn ? 'স্বয়ংক্রিয়' : 'Auto-Detected')}
            </span>
          </div>

 <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'executive-smartchip', label: 'Executive Smartchip', labelBn: 'এক্সিকিউটিভ স্মার্টচিপ' },
              { id: 'tech-silicon', label: 'Tech Silicon Pass', labelBn: 'টেক সিলিকন পাস' },
              { id: 'cyber-keycard', label: 'Cyber Keycard', labelBn: 'সাইবার কীকার্ড' },
              { id: 'medical-emergency', label: 'Medical Emergency', labelBn: 'চিকিৎসা জরুরি' },
              { id: 'conference-vip', label: 'VIP Pass & Lanyard', labelBn: 'ভিআইপি পাস' },
              { id: 'swiss-minimalist', label: 'Swiss Minimalist', labelBn: 'সুইস সাধারণ' },
              { id: 'sports-athletic', label: 'Athletic Varsity', labelBn: 'ক্রীড়া' },
              { id: 'police-security', label: 'Police / Security', labelBn: 'পুলিশ / নিরাপত্তা' },
              { id: 'horizontal-dualcol', label: 'Landscape Dual-Col', labelBn: 'আনুভূমিক দুই কলাম' },
              { id: 'standard-corporate', label: 'Standard Corporate', labelBn: 'স্ট্যান্ডার্ড কর্পোরেট' },
            ].map((archetype) => (
              <button
                key={archetype.id}
                type="button"
                onClick={() => onChange({ 
                  ...data, 
                  designType: archetype.id as IDCardDesignType,
                  layout: archetype.id.startsWith('horizontal-') ? 'horizontal' : 'vertical'
                })}
 className={`p-2 rounded-xl border text-left text-xs font-medium transition ${
                  data.designType === archetype.id
                    ? 'border-[#b8912a] bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] font-bold ring-2 ring-[var(--rg-accent)]/20'
                    : 'border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {bn ? archetype.labelBn : archetype.label}
              </button>
            ))}
          </div>
        </div>

        {/* Color Theme Selector & Custom Color Pickers */}
 <div className="pt-3 border-t border-slate-100 dark:border-[var(--rg-surface-2)] space-y-3">
 <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
 <Palette className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
            {bn ? 'থিমের রঙ' : 'Theme Colors & Accents'}
          </span>

          {/* Presets */}
 <div className="flex flex-wrap gap-2">
            {themePresets.map((theme) => {
              const isActive = data.primaryColor === theme.primary && data.secondaryColor === theme.secondary;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      theme: theme.id,
                      primaryColor: theme.primary,
                      secondaryColor: theme.secondary,
                    })
                  }
 className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                    isActive
                      ? 'border-[var(--rg-accent)] bg-[var(--rg-accent-soft)]/60 dark:bg-[var(--rg-accent-soft)] text-slate-900 dark:text-white font-bold ring-2 ring-[var(--rg-accent)]/20'
                      : 'border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] text-slate-600 dark:text-slate-400 hover:bg-[var(--rg-bg-soft)]'
                  }`}
                >
 <div className="flex items-center -space-x-1">
 <span className="w-3 h-3 rounded-full ring-1 ring-white" style={{ backgroundColor: theme.primary}} />
 <span className="w-3 h-3 rounded-full ring-1 ring-white" style={{ backgroundColor: theme.secondary}} />
                  </div>
                  <span>{bn ? theme.nameBn : theme.name}</span>
                </button>
              );
            })}
          </div>

          {/* Custom Color Pickers */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
 <div className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/50">
 <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {bn ? 'প্রধান হেডার রঙ' : 'Primary Header Color'}
              </label>
 <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={data.primaryColor || '#1e3a8a'}
                  onChange={(e) => onChange({ ...data, primaryColor: e.target.value })}
 className="w-7 h-7 rounded border border-[var(--rg-border-strong)] cursor-pointer p-0.5 bg-transparent"
                />
 <span className="text-xs font-mono text-slate-500 uppercase">
                  {data.primaryColor || '#1e3a8a'}
                </span>
              </div>
            </div>

 <div className="flex items-center justify-between p-2.5 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/50">
 <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {bn ? 'দ্বিতীয় ব্যাজ রঙ' : 'Secondary Badge Color'}
              </label>
 <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={data.secondaryColor || '#0284c7'}
                  onChange={(e) => onChange({ ...data, secondaryColor: e.target.value })}
 className="w-7 h-7 rounded border border-[var(--rg-border-strong)] cursor-pointer p-0.5 bg-transparent"
                />
 <span className="text-xs font-mono text-slate-500 uppercase">
                  {data.secondaryColor || '#0284c7'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Academic Institution Details & Logo */}
 <div className="rg-card rounded-lg p-5 space-y-4 text-xs">
 <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs uppercase tracking-wider flex items-center gap-1.5">
 <Building className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
          {bn ? 'প্রতিষ্ঠান ও ক্যাম্পাসের তথ্য' : 'Institution & Campus Information'}
        </span>
        
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
 <div className="flex items-center justify-between mb-1">
 <label className="font-semibold text-slate-700 dark:text-slate-300">{t.idCard.instituteName}</label>
 <span className="text-[10px] text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] font-semibold">{bn ? '🇧🇩 বাংলাদেশি সাজেশন' : '🇧🇩 BD Suggestions'}</span>
            </div>
            <input
              type="text"
              list="bd-idcard-institutions-list"
              value={data.instituteName}
              onChange={(e) => onChange({ ...data, instituteName: e.target.value })}
              placeholder={bn ? 'যেমন: বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয় (BUET)' : 'e.g. Bangladesh University of Engineering and Technology (BUET)'}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none"
            />
            <datalist id="bd-idcard-institutions-list">
              {BANGLADESHI_UNIVERSITIES.map((uni) => (
                <option key={uni} value={uni} />
              ))}
              {BANGLADESHI_COLLEGES.map((col) => (
                <option key={col} value={col} />
              ))}
            </datalist>

            {/* Quick BD University Pills */}
 <div className="flex flex-wrap gap-1 mt-2">
              {[
                'BUET',
                'University of Dhaka',
                'North South University (NSU)',
                'BRAC University',
                'Jahangirnagar University',
                'Rajshahi University',
                'Chittagong University',
                'SUST',
                'Dhaka Medical College',
                'Notre Dame College, Dhaka'
              ].map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => onChange({ ...data, instituteName: name })}
 className="px-2 py-0.5 rounded-md text-[10px] bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] hover:bg-[var(--rg-accent-soft)] border border-[var(--rg-border)]/60 dark:border-[var(--rg-border)]/80 transition cursor-pointer"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t.idCard.instituteSub}</label>
            <input
              type="text"
              value={data.instituteSub}
              onChange={(e) => onChange({ ...data, instituteSub: e.target.value })}
              placeholder={bn ? 'যেমন: ছাত্র পরিচয়পত্র' : 'e.g. Student Identity Card'}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none"
            />
          </div>
        </div>

        {/* Institution Logo Controls */}
 <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]/60">
 <div className="flex items-center gap-3">
            {data.instituteLogoUrl ? (
 <img src={data.instituteLogoUrl} alt="Logo" className="w-12 h-12 rounded-full object-cover border-2 border-[var(--rg-accent)] bg-white p-0.5 shadow-xs" />
            ) : (
 <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400 text-[10px] font-bold">
                LOGO
              </div>
            )}
            <div>
 <span className="font-bold text-slate-800 dark:text-slate-200 block">{bn ? 'প্রতিষ্ঠানের সিল / লোগো' : 'Institution Seal / Emblem'}</span>
 <span className="text-[11px] text-slate-500">{bn ? 'PNG, SVG বা JPG চলবে' : 'PNG, SVG or JPG supported'}</span>
            </div>
          </div>

 <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] hover:bg-white dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs"
            >
 <Upload className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
              <span>{t.idCard.uploadLogo}</span>
            </button>
            <input 
              ref={logoInputRef}
              type="file" 
              accept="image/*" 
              onChange={handleLogoUpload} 
 className="hidden" 
            />

            {data.instituteLogoUrl && (
              <button
                type="button"
                onClick={() => onChange({ ...data, instituteLogoUrl: '' })}
 className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                title={bn ? 'লোগো সরান' : 'Remove Logo'}
              >
 <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. Student Personal Details & Portrait */}
 <div className="rg-card rounded-lg p-5 space-y-4 text-xs">
 <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs uppercase tracking-wider flex items-center gap-1.5">
 <User className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
          {bn ? 'ছাত্রের পরিচয় ও তথ্য' : 'Student Identification & Credentials'}
        </span>

        {/* Student Photo Card */}
 <div className="p-4 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 rounded-xl flex flex-wrap items-center justify-between gap-4 border border-[var(--rg-border)]/70 dark:border-[var(--rg-border-strong)]/60">
 <div className="flex items-center gap-3.5">
            {data.studentPhotoUrl ? (
              <img
                src={data.studentPhotoUrl}
                alt="Student"
 className="w-16 h-16 rounded-xl object-cover border-2 border-[var(--rg-accent)] shadow-sm"
              />
            ) : (
 <div className="w-16 h-16 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400">
 <User className="w-8 h-8" />
              </div>
            )}
            <div>
 <span className="font-bold text-slate-900 dark:text-white block text-sm">{bn ? 'অফিসিয়াল ছবি' : 'Official ID Portrait'}</span>
 <span className="text-[11px] text-slate-500">{bn ? 'বর্গাকার বা পোর্ট্রেট ছবি ভালো' : 'Square or portrait ratio recommended'}</span>
            </div>
          </div>

 <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg rg-btn-primary text-white font-semibold text-xs shadow-xs transition"
            >
 <Upload className="w-3.5 h-3.5" />
              <span>{t.idCard.uploadPhoto}</span>
            </button>
            <input 
              ref={photoInputRef}
              type="file" 
              accept="image/*" 
              onChange={handlePhotoUpload} 
 className="hidden" 
            />

            {data.studentPhotoUrl && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenCrop(data.studentPhotoUrl)}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] text-slate-700 dark:text-slate-200 hover:bg-[var(--rg-bg-soft)] font-semibold text-xs"
                >
 <Crop className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
                  <span>{t.actions.cropPhoto}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ ...data, studentPhotoUrl: '' })}
 className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                  title={bn ? 'ছবি সরান' : 'Remove Photo'}
                >
 <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Input Fields Grid */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
 <User className="w-3 h-3 text-slate-400" />
              <span>{t.idCard.studentName}</span>
            </label>
            <input
              type="text"
              value={data.studentName}
              onChange={(e) => onChange({ ...data, studentName: e.target.value })}
              placeholder={bn ? 'যেমন: মো. আরিফুল ইসলাম / ফাতেমা আক্তার' : 'e.g. Md. Ariful Islam / Fatema Akter'}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none font-medium"
            />
          </div>

          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
 <CreditCard className="w-3 h-3 text-slate-400" />
              <span>{t.idCard.idNumber}</span>
            </label>
            <input
              type="text"
              value={data.idNumber}
              onChange={(e) => onChange({ ...data, idNumber: e.target.value })}
              placeholder={bn ? 'যেমন: ২০২৫-১০-০০৫' : 'e.g. 2025-10-005'}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none font-mono font-bold"
            />
          </div>

          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
 <GraduationCap className="w-3 h-3 text-slate-400" />
              <span>{t.idCard.department}</span>
            </label>
            <input
              type="text"
              value={data.department}
              onChange={(e) => onChange({ ...data, department: e.target.value })}
              placeholder={bn ? 'যেমন: কম্পিউটার সায়েন্স ও ইঞ্জিনিয়ারিং' : 'e.g. Computer Science & Engineering'}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none"
            />
          </div>

          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
 <Calendar className="w-3 h-3 text-slate-400" />
              <span>{t.idCard.batch}</span>
            </label>
            <input
              type="text"
              value={data.batch}
              onChange={(e) => onChange({ ...data, batch: e.target.value })}
              placeholder={bn ? 'যেমন: ২০২৩-২০২৭ (২৪তম ব্যাচ)' : 'e.g. 2023-2027 (24th Batch)'}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none"
            />
          </div>

          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
 <HeartPulse className="w-3 h-3 text-red-500" />
              <span>{t.idCard.bloodGroup}</span>
            </label>
            <select
              value={data.bloodGroup}
              onChange={(e) => onChange({ ...data, bloodGroup: e.target.value })}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none font-bold text-red-600"
            >
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>

          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
 <Calendar className="w-3 h-3 text-green-500" />
              <span>{t.idCard.validity}</span>
            </label>
            <input
              type="text"
              value={data.validity}
              onChange={(e) => onChange({ ...data, validity: e.target.value })}
              placeholder={bn ? 'যেমন: ডিসেম্বর ২০২৭' : 'e.g. Dec 2027'}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none"
            />
          </div>

          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
 <Phone className="w-3 h-3 text-slate-400" />
              <span>{t.idCard.studentPhone}</span>
            </label>
            <input
              type="text"
              value={data.studentPhone || ''}
              onChange={(e) => onChange({ ...data, studentPhone: e.target.value })}
              placeholder={bn ? 'যেমন: +880 1700 000000' : 'e.g. +880 1700 000000'}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none"
            />
          </div>

          <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
 <Phone className="w-3 h-3 text-red-500" />
              <span>{t.idCard.emergencyContact}</span>
            </label>
            <input
              type="text"
              value={data.emergencyContact}
              onChange={(e) => onChange({ ...data, emergencyContact: e.target.value })}
              placeholder={bn ? 'যেমন: +880 1800 000000' : 'e.g. +880 1800 000000'}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none font-bold text-red-600"
            />
          </div>

          {/* Additional Residential Address */}
 <div className="sm:col-span-2">
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
 <MapPin className="w-3 h-3 text-slate-400" />
              <span>{bn ? 'বাসার ঠিকানা (পেছনে ছাপা হবে)' : 'Residential Address (Printed on Back Side)'}</span>
            </label>
            <input
              type="text"
              value={data.address || ''}
              onChange={(e) => onChange({ ...data, address: e.target.value })}
              placeholder={bn ? 'যেমন: বাড়ি ১৪, রোড ৫, ধানমন্ডি, ঢাকা-১২০৫' : 'e.g. House 14, Road 5, Dhanmondi, Dhaka-1205'}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 4. Digital Verification: QR Code & Barcode */}
 <div className="rg-card rounded-lg p-5 space-y-4 text-xs">
 <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs uppercase tracking-wider flex items-center gap-1.5">
 <QrCode className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
          {bn ? 'ডিজিটাল যাচাই: QR কোড ও বারকোড' : 'Digital Verification: QR Code & Scannable Barcode'}
        </span>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
 <div className="flex items-center justify-between mb-1">
 <label className="font-semibold text-slate-700 dark:text-slate-300">{t.idCard.qrPayload}</label>
              <button
                type="button"
                onClick={() => onChange({ ...data, qrPayload: '' })}
 className="text-[10px] text-[var(--rg-accent)] font-semibold hover:underline"
              >
                {bn ? 'লিংক মুছুন' : 'Clear link'}
              </button>
            </div>
            <input
              type="text"
              value={data.qrPayload}
              onChange={(e) => onChange({ ...data, qrPayload: e.target.value })}
              placeholder={bn ? 'নিজের যাচাই লিংক দিন — খালি থাকলে QR হবে না' : 'Your own verification link — empty means no QR'}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none font-mono text-[11px]"
            />
          </div>

          <div>
 <div className="flex items-center justify-between mb-1">
 <label className="font-semibold text-slate-700 dark:text-slate-300">{t.idCard.barcode}</label>
              <button
                type="button"
                onClick={generateRandomBarcode}
 className="text-[10px] text-[var(--rg-accent)] font-semibold hover:underline flex items-center gap-0.5"
              >
 <Sparkles className="w-2.5 h-2.5" />
                <span>{bn ? 'এলোমেলো নম্বর' : 'Randomize'}</span>
              </button>
            </div>
            <input
              type="text"
              value={data.barcodeNumber}
              onChange={(e) => onChange({ ...data, barcodeNumber: e.target.value })}
              placeholder="890123456789"
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[var(--rg-accent)] focus:outline-none font-mono font-bold"
            />
          </div>
        </div>
      </div>

      {/* 5. {bn ? 'রেজিস্ট্রার / অধ্যক্ষের স্বাক্ষর' : 'Registrar / Principal Signature'} */}
 <div className="rg-card rounded-lg p-5 space-y-3 text-xs">
 <span className="font-bold text-slate-800 dark:text-slate-200 block text-xs uppercase tracking-wider flex items-center gap-1.5">
 <PenTool className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
          {bn ? 'কর্তৃপক্ষের স্বাক্ষর' : 'Authority Signature'}
        </span>

 <div className="p-3 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 rounded-xl flex items-center justify-between gap-3 border border-[var(--rg-border)]/70 dark:border-[var(--rg-border-strong)]/60">
          <div>
 <span className="font-bold text-slate-800 dark:text-slate-200 block">{bn ? 'রেজিস্ট্রার / অধ্যক্ষের স্বাক্ষর' : 'Registrar / Principal Signature'}</span>
 <span className="text-[11px] text-slate-500">{bn ? 'টাচ/মাউসে আঁকুন বা PNG স্বাক্ষর আপলোড করুন' : 'Draw with touch/mouse or upload PNG signature'}</span>
          </div>

 <div className="flex items-center gap-2">
            {data.signatureUrl && (
 <div className="h-8 w-20 bg-white dark:bg-[var(--rg-surface-2)] border rounded p-0.5 flex items-center justify-center">
 <img src={data.signatureUrl} alt="Signature" className="max-h-full max-w-full object-contain" />
              </div>
            )}
            
            <button
              type="button"
              onClick={onOpenSignature}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg rg-btn-primary text-white font-semibold text-xs shadow-xs transition"
            >
 <PenTool className="w-3.5 h-3.5" />
              <span>{data.signatureUrl ? 'Edit Signature' : t.idCard.authorizedSign}</span>
            </button>

            {data.signatureUrl && (
              <button
                type="button"
                onClick={() => onChange({ ...data, signatureUrl: '' })}
 className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                title={bn ? 'স্বাক্ষর সরান' : 'Remove Signature'}
              >
 <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bangladesh fields */}
 <div className="rg-card rounded-lg p-5 space-y-3 border border-green-200 dark:border-green-800/60">
        <div>
 <span className="text-sm font-bold text-green-800 dark:text-green-200 block">🇧🇩 {lang === 'bn' ? 'বাংলাদেশি তথ্য (স্কুল/কলেজ/মাদ্রাসা/অফিস)' : 'Bangladesh Info (School/College/Madrasa/Office)'}</span>
 <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'শ্রেণি, শাখা, রোল, সেশন ও অভিভাবকের মোবাইল কার্ডে দেখাবে। শিশুদের কার্ডে বাড়ির ঠিকানা ও জন্ম তারিখ দেবেন না। রক্তের গ্রুপ ঐচ্ছিক।' : 'Class, section, roll, session and guardian mobile show on the card. For children, do not print home address or date of birth. Blood group is optional.'}
          </span>
        </div>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {bdField('Institute Name (Bangla)', 'প্রতিষ্ঠানের নাম (বাংলা)', 'instituteNameBn', bn ? 'যেমন: মিরপুর সরকারি উচ্চ বিদ্যালয়, ঢাকা' : 'e.g. Mirpur Govt. High School, Dhaka')}
 {bdField('Class', 'শ্রেণি', 'className', bn ? 'যেমন: দশম শ্রেণি / HSC ১ম বর্ষ / দাখিল ৯' : 'e.g. Class 10 / HSC 1st Year / Dakhil 9')}
          {bdField('Section', 'শাখা', 'section', bn ? 'যেমন: ক / খ / পদ্মা' : 'e.g. A / B')}
          {bdField('Shift', 'শিফট', 'shift', bn ? 'প্রভাতি / দিবা' : 'Morning / Day')}
          {bdField('Group', 'বিভাগ', 'group', bn ? 'বিজ্ঞান / ব্যবসায় শিক্ষা / মানবিক' : 'Science / Business Studies / Humanities')}
          {bdField('Roll', 'রোল', 'roll', bn ? 'যেমন: ০৫' : 'e.g. 05')}
          {bdField('Session', 'সেশন', 'session', bn ? 'যেমন: ২০২৫-২৬' : 'e.g. 2025-26')}
          {bdField('Guardian Name', 'অভিভাবকের নাম', 'guardianName', bn ? 'যেমন: মো. আব্দুল করিম' : 'e.g. Md. Abdul Karim')}
          {bdField('Guardian Mobile', 'অভিভাবকের মোবাইল', 'guardianPhone', '01712-345678')}
          {bdField('Designation (teacher/employee)', 'পদবী (শিক্ষক/কর্মী)', 'designation', bn ? 'যেমন: সহকারী শিক্ষক / সিনিয়র অফিসার' : 'e.g. Assistant Teacher / Senior Officer')}
          {bdField('Joining Date (employee)', 'যোগদানের তারিখ (কর্মী)', 'joiningDate', bn ? 'যেমন: ০১ জানুয়ারি ২০২৪' : 'e.g. 01 Jan 2024')}
        </div>
      </div>

    </div>
  );
};
