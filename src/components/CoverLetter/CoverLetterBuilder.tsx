import React, { useRef, useState } from 'react';
import { Download, Printer, Loader2, RefreshCw } from 'lucide-react';
import type { Language } from '../../types';
import type { CoverLetterData, CoverStyle } from '../../lib/documents';
import { COVER_DEFAULTS, localizeCoverDate } from '../../lib/documents';
import { DocumentLanguageToggle } from '../DocumentLanguageToggle';
import { triggerPrint } from '../../utils/helpers';

interface Props {
  data: CoverLetterData;
  lang: Language;
  onChange: (d: CoverLetterData) => void;
  onSyncFromCV: () => void;
  showToast: (msg: string) => void;
}

const STYLES: { id: CoverStyle; en: string; bn: string }[] = [
  { id: 'modern', en: 'Modern', bn: 'আধুনিক' },
  { id: 'classic', en: 'Classic', bn: 'ঐতিহ্যবাহী' },
  { id: 'minimal', en: 'Minimal', bn: 'সাধারণ' },
];

export const CoverLetterBuilder: React.FC<Props> = ({ data, lang, onChange, onSyncFromCV, showToast }) => {
  const bn = lang === 'bn';
  const [busy, setBusy] = useState(false);
  const docRef = useRef<HTMLDivElement>(null);
  const set = (patch: Partial<CoverLetterData>) => onChange({ ...data, ...patch });
  const outLang: Language = data.outputLanguage === 'bn' ? 'bn' : 'en';
  const changeLetterLanguage = (next: Language) => {
    if (next === outLang) return;
    const from = COVER_DEFAULTS[outLang];
    const to = COVER_DEFAULTS[next];
    const untouched = data.greeting === from.greeting && data.body === from.body && data.closing === from.closing;
    const patch: Partial<CoverLetterData> = {
      outputLanguage: next,
      date: localizeCoverDate(data.date, next),
    };
    if (untouched && window.confirm(bn
      ? 'চিঠির নমুনা লেখাটা নতুন ভাষায় বদলে দেব? আপনার নিজের লেখা বদলাবে না।'
      : 'Also switch the untouched sample letter text to the new language? Your own writing will not change.')) {
      patch.greeting = to.greeting;
      patch.body = to.body;
      patch.closing = to.closing;
      if (data.recipientName === from.recipientName) patch.recipientName = to.recipientName;
      if (data.companyLocation === from.companyLocation) patch.companyLocation = to.companyLocation;
    }
    set(patch);
  };

  const downloadPDF = async () => {
    if (!docRef.current || busy) return;
    setBusy(true);
    try {
      const { downloadElementAsPDF } = await import('../../utils/exportUtils');
      const ok = await downloadElementAsPDF(docRef.current, `${data.senderName || 'Cover'}_Cover_Letter`, { orientation: 'portrait', format: 'a4', pixelRatio: 2.5 });
      showToast(ok ? (bn ? 'PDF ডাউনলোড হয়েছে ✓' : 'PDF downloaded ✓') : (bn ? 'PDF তৈরি হয়নি — আবার চেষ্টা করুন' : 'PDF failed — please try again'));
    } finally { setBusy(false); }
  };

  const field = (label: string, key: keyof CoverLetterData, placeholder = '') => (
 <label className="block">
 <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{label}</span>
      <input value={String(data[key])} placeholder={placeholder} onChange={(e) => set({ [key]: e.target.value } as Partial<CoverLetterData>)}
 className="rg-input mt-1 w-full px-3 py-2.5 min-h-[44px] text-sm" />
    </label>
  );

  const accent = data.primaryColor || '#4f46e5';
  const paragraphs = data.body.split(/\n\s*\n/).filter(Boolean);

  return (
 <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden">
      {/* Editor */}
 <div className="no-print flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
 <div className="max-w-xl mx-auto space-y-4">
 <div className="flex flex-wrap items-center justify-between gap-2">
 <h2 className="text-xl font-bold text-slate-900 dark:text-white">{bn ? 'কভার লেটার' : 'Cover Letter'}</h2>
 <button onClick={onSyncFromCV} className="rg-icon-btn px-3 py-2 min-h-[40px] text-xs font-bold inline-flex items-center gap-1.5">
 <RefreshCw className="w-3.5 h-3.5" />{bn ? 'সিভি থেকে নাম/যোগাযোগ নিন' : 'Sync name/contact from CV'}
            </button>
          </div>

 <div className="rg-card p-4 space-y-3">
 <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{bn ? 'ডিজাইন' : 'Design'}</h3>
            <DocumentLanguageToggle uiLang={lang} value={outLang} onChange={changeLetterLanguage}
              labelEn="Letter Language / চিঠির ভাষা" labelBn="চিঠির ভাষা / Letter Language" />
 <div className="flex flex-wrap gap-2" role="group" aria-label={bn ? 'স্টাইল' : 'Style'}>
              {STYLES.map((s) => (
                <button key={s.id} onClick={() => set({ style: s.id })} aria-pressed={data.style === s.id}
 className={`px-3.5 py-2 min-h-[40px] rounded-md text-xs font-bold ${data.style === s.id ? 'rg-btn-primary' : 'rg-icon-btn'}`}>
                  {bn ? s.bn : s.en}
                </button>
              ))}
 <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                {bn ? 'রং' : 'Colour'}
                <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(accent) ? accent : '#4f46e5'} onChange={(e) => set({ primaryColor: e.target.value })}
 className="w-10 h-10 rounded-lg cursor-pointer bg-transparent" aria-label={bn ? 'রং বেছে নিন' : 'Pick colour'} />
              </label>
            </div>
          </div>

 <div className="rg-card p-4 grid sm:grid-cols-2 gap-3">
 <h3 className="font-extrabold text-sm text-slate-900 dark:text-white sm:col-span-2">{bn ? 'আপনার তথ্য' : 'Your details'}</h3>
            {field(bn ? 'নাম' : 'Full name', 'senderName')}
            {field(bn ? 'পদবি' : 'Job title', 'senderTitle')}
            {field(bn ? 'ইমেইল' : 'Email', 'email')}
            {field(bn ? 'ফোন' : 'Phone', 'phone')}
            {field(bn ? 'ঠিকানা / শহর' : 'Location', 'location')}
            {field(bn ? 'তারিখ' : 'Date', 'date')}
          </div>

 <div className="rg-card p-4 grid sm:grid-cols-2 gap-3">
 <h3 className="font-extrabold text-sm text-slate-900 dark:text-white sm:col-span-2">{bn ? 'কার কাছে পাঠাচ্ছেন' : 'Recipient'}</h3>
            {field(bn ? 'প্রাপকের নাম' : 'Recipient name', 'recipientName', bn ? 'যেমন: নিয়োগ ব্যবস্থাপক' : 'e.g. Hiring Manager')}
            {field(bn ? 'প্রাপকের পদবি' : 'Recipient title', 'recipientTitle')}
            {field(bn ? 'কোম্পানি' : 'Company', 'company')}
            {field(bn ? 'কোম্পানির ঠিকানা' : 'Company location', 'companyLocation')}
            {field(bn ? 'যে পদের জন্য আবেদন' : 'Role you apply for', 'role')}
            {field(bn ? 'বিষয় (ঐচ্ছিক)' : 'Subject (optional)', 'subject')}
          </div>

 <div className="rg-card p-4 space-y-3">
 <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{bn ? 'চিঠি' : 'Letter'}</h3>
            {field(bn ? 'সম্বোধন' : 'Greeting', 'greeting')}
 <label className="block">
 <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{bn ? 'মূল লেখা (ফাঁকা লাইন দিয়ে প্যারা ভাগ করুন)' : 'Body (blank line = new paragraph)'}</span>
              <textarea value={data.body} onChange={(e) => set({ body: e.target.value })} rows={12}
 className="rg-input mt-1 w-full px-3 py-2.5 text-sm leading-relaxed" />
            </label>
            {field(bn ? 'শেষের শুভেচ্ছা' : 'Closing', 'closing')}
          </div>
        </div>
      </div>

      {/* Preview */}
 <div className="print-preview flex-1 min-h-0 h-full overflow-auto rg-preview-stage p-4 sm:p-6 flex flex-col items-center">
 <div className="no-print flex gap-2 mb-4">
 <button onClick={downloadPDF} disabled={busy} className="rg-btn-primary px-4 py-2.5 min-h-[44px] rounded-md text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60">
 {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}PDF
          </button>
 <button onClick={() => triggerPrint(`${data.senderName || 'Cover'}_Cover_Letter`, 'portrait')} className="rg-icon-btn px-4 py-2.5 min-h-[44px] text-xs font-bold inline-flex items-center gap-1.5">
 <Printer className="w-4 h-4" />{bn ? 'প্রিন্ট' : 'Print'}
          </button>
        </div>

 <div ref={docRef} id="cover-letter-node" className="print-document bg-white text-slate-900 shadow-sm shrink-0"
          style={{ width: '210mm', maxWidth: '100%', minHeight: '297mm', boxSizing: 'border-box', padding: '18mm 20mm', fontFamily: outLang === 'bn' ? "'Hind Siliguri', sans-serif" : data.style === 'classic' ? 'Georgia, serif' : 'inherit' }}>
          {data.style === 'modern' ? (
            <header style={{ borderBottom: `3px solid ${accent}`, paddingBottom: 14, marginBottom: 22 }}>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: accent, margin: 0, overflowWrap: 'anywhere' }}>{data.senderName || (outLang === 'bn' ? 'আপনার নাম' : 'Your Name')}</h1>
              {data.senderTitle && <p style={{ margin: '2px 0', fontWeight: 600 }}>{data.senderTitle}</p>}
              <p style={{ margin: 0, fontSize: 12, color: '#475569' }}>{[data.email, data.phone, data.location].filter(Boolean).join('  ·  ')}</p>
            </header>
          ) : (
            <header style={{ marginBottom: 22, textAlign: data.style === 'classic' ? 'center' : 'left' }}>
              <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, overflowWrap: 'anywhere' }}>{data.senderName || (outLang === 'bn' ? 'আপনার নাম' : 'Your Name')}</h1>
              {data.senderTitle && <p style={{ margin: '2px 0', fontWeight: 600 }}>{data.senderTitle}</p>}
              <p style={{ margin: 0, fontSize: 12, color: '#475569' }}>{[data.email, data.phone, data.location].filter(Boolean).join('  ·  ')}</p>
              {data.style === 'classic' && <hr style={{ border: 'none', borderTop: `1px solid ${accent}`, marginTop: 12 }} />}
            </header>
          )}

          <p style={{ fontSize: 13 }}>{data.date}</p>
          <div style={{ fontSize: 13, margin: '14px 0' }}>
            {data.recipientName && <p style={{ margin: 0, fontWeight: 700 }}>{data.recipientName}</p>}
            {data.recipientTitle && <p style={{ margin: 0 }}>{data.recipientTitle}</p>}
            {data.company && <p style={{ margin: 0 }}>{data.company}</p>}
            {data.companyLocation && <p style={{ margin: 0 }}>{data.companyLocation}</p>}
          </div>

          {(data.subject || data.role) && (
            <p style={{ fontSize: 13, fontWeight: 700, margin: '14px 0' }}>
              {data.subject || (outLang === 'bn' ? `বিষয়: ${data.role} পদে আবেদন` : `Subject: Application for the position of ${data.role}`)}
            </p>
          )}

          <p style={{ fontSize: 13.5 }}>{data.greeting}</p>
          {paragraphs.map((para, i) => (
            <p key={i} style={{ fontSize: 13.5, lineHeight: 1.75, margin: '0 0 12px', textAlign: 'justify', whiteSpace: 'pre-line' }}>{para}</p>
          ))}
          <p style={{ fontSize: 13.5, marginTop: 20 }}>{data.closing}</p>
          <p style={{ fontSize: 14, fontWeight: 800, color: data.style === 'minimal' ? '#0f172a' : accent }}>{data.senderName}</p>
          {data.senderTitle && <p style={{ fontSize: 12.5, color: '#475569', margin: 0 }}>{data.senderTitle}</p>}
        </div>
      </div>
    </div>
  );
};
