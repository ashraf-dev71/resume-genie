import React, { useRef, useState } from 'react';
import { FileText, Mail, Plus, Copy, Trash2, Pencil, Download, Upload, CreditCard, ScrollText, Award, Check } from 'lucide-react';
import type { AppTab, Language } from '../types';
import type { CVDocument, CoverDocument } from '../lib/documents';

interface Props {
  lang: Language;
  cvDocs: CVDocument[]; activeCvId: string;
  coverDocs: CoverDocument[]; activeCoverId: string;
  onOpenCV: (id: string) => void; onNewCV: () => void; onDuplicateCV: (id: string) => void;
  onDeleteCV: (id: string) => void; onRenameCV: (id: string, name: string) => void;
  onOpenCover: (id: string) => void; onNewCover: () => void; onDuplicateCover: (id: string) => void;
  onDeleteCover: (id: string) => void; onRenameCover: (id: string, name: string) => void;
  onExportBackup: () => void; onImportFile: (file: File) => void;
  onGoTab: (tab: AppTab) => void;
}

const fmtDate = (ts: number, lang: Language) =>
  new Date(ts).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const Dashboard: React.FC<Props> = (p) => {
  const bn = p.lang === 'bn';
  const fileRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const card = (
    doc: { id: string; name: string; updatedAt: number },
    active: boolean, icon: React.ReactNode, subtitle: string,
    onOpen: () => void, onDup: () => void, onDel: () => void, onRename: (n: string) => void, canDelete: boolean,
  ) => (
 <article key={doc.id} className={`rg-card p-4 flex flex-col gap-3 ${active ? 'ring-2 ring-[var(--rg-accent)]/70' : ''}`}>
 <div className="flex items-start gap-3">
 <div className="rg-logo w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0">{icon}</div>
 <div className="min-w-0 flex-1">
          {editing === doc.id ? (
 <form onSubmit={(e) => { e.preventDefault(); onRename(draft); setEditing(null);}} className="flex gap-1">
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={bn ? 'নাম' : 'Name'}
 className="rg-input flex-1 min-w-0 px-2 py-1 text-sm" />
 <button type="submit" aria-label={bn ? 'সেভ' : 'Save name'} className="rg-icon-btn px-2 min-h-[36px]"><Check className="w-4 h-4" /></button>
            </form>
          ) : (
 <h3 className="font-bold truncate text-slate-900 dark:text-white">{doc.name}</h3>
          )}
 <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>
 <p className="text-[11px] text-slate-400">{bn ? 'সর্বশেষ এডিট' : 'Edited'} {fmtDate(doc.updatedAt, p.lang)}{active ? (bn ? ' · এখন খোলা' : ' · open now') : ''}</p>
        </div>
      </div>
 <div className="flex flex-wrap gap-1.5">
 <button onClick={onOpen} className="rg-btn-primary px-3.5 py-2 min-h-[40px] rounded-md text-xs font-bold">{bn ? 'খুলুন' : 'Open'}</button>
 <button onClick={() => { setEditing(doc.id); setDraft(doc.name);}} aria-label={bn ? 'নাম বদলান' : 'Rename'} className="rg-icon-btn px-3 min-h-[40px] text-xs font-semibold inline-flex items-center gap-1"><Pencil className="w-3.5 h-3.5" />{bn ? 'নাম' : 'Rename'}</button>
 <button onClick={onDup} aria-label={bn ? 'কপি করুন' : 'Duplicate'} className="rg-icon-btn px-3 min-h-[40px] text-xs font-semibold inline-flex items-center gap-1"><Copy className="w-3.5 h-3.5" />{bn ? 'কপি' : 'Copy'}</button>
        {canDelete && (
          <button onClick={() => { if (window.confirm(bn ? `"${doc.name}" মুছে ফেলবেন?${active ? ' এটি এখন খোলা আছে — পরের ডকুমেন্টটি খুলবে।' : ''}` : `Delete "${doc.name}"?${active ? ' It is open now — the next document will open instead.' : ''}`)) onDel(); }}
 aria-label={bn ? 'মুছুন' : 'Delete'} className="rg-icon-btn px-3 min-h-[40px] text-xs font-semibold inline-flex items-center gap-1 text-red-500"><Trash2 className="w-3.5 h-3.5" />{bn ? 'মুছুন' : 'Delete'}</button>
        )}
      </div>
    </article>
  );

  return (
 <div className="flex-1 overflow-y-auto p-4 sm:p-6">
 <div className="max-w-6xl mx-auto space-y-8">
 <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
 <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{bn ? 'আমার ডকুমেন্ট' : 'My Documents'}</h2>
 <p className="text-sm text-slate-500 dark:text-slate-400">{bn ? 'সব ডকুমেন্ট আপনার ব্রাউজারেই সেভ থাকে — সার্ভারে যায় না। পূর্ণ ব্যাকআপে সিভি, কভার লেটার, আইডি কার্ড, সার্টিফিকেট ও স্কিল ব্যাজ থাকে; ইমপোর্টের আগে নিশ্চিতকরণ চাওয়া হবে, আর একক সিভি ফাইল নতুন ডকুমেন্ট হিসেবে যোগ হবে।' : 'Everything is saved in your browser only — nothing goes to a server. The full backup includes CVs, cover letters, ID card, certificate and skill badges; import asks before replacing anything, and a single-CV file is added as a new document.'}</p>
          </div>
 <div className="flex flex-wrap gap-2">
 <button onClick={p.onExportBackup} className="rg-icon-btn px-3.5 py-2 min-h-[40px] text-xs font-bold inline-flex items-center gap-1.5"><Download className="w-4 h-4" />{bn ? 'পূর্ণ ব্যাকআপ ডাউনলোড' : 'Download full backup'}</button>
 <button onClick={() => fileRef.current?.click()} className="rg-icon-btn px-3.5 py-2 min-h-[40px] text-xs font-bold inline-flex items-center gap-1.5"><Upload className="w-4 h-4" />{bn ? 'ব্যাকআপ / সিভি ইমপোর্ট' : 'Import backup / CV'}</button>
 <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" aria-label={bn ? 'ব্যাকআপ ফাইল বেছে নিন' : 'Choose backup file'}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) p.onImportFile(f); e.target.value = ''; }} />
          </div>
        </header>

        <section aria-labelledby="dash-cvs">
 <div className="flex items-center justify-between mb-3">
 <h3 id="dash-cvs" className="font-extrabold text-slate-900 dark:text-white">{bn ? `সিভি (${p.cvDocs.length})` : `CVs (${p.cvDocs.length})`}</h3>
 <button onClick={p.onNewCV} className="rg-btn-primary px-3.5 py-2 min-h-[40px] rounded-md text-xs font-bold inline-flex items-center gap-1"><Plus className="w-4 h-4" />{bn ? 'নতুন সিভি' : 'New CV'}</button>
          </div>
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
 {p.cvDocs.map((d) => card(d, d.id === p.activeCvId, <FileText className="w-5 h-5" />,
              d.data.profile.jobTitle || (bn ? 'পদবি দেওয়া হয়নি' : 'No job title yet'),
              () => p.onOpenCV(d.id), () => p.onDuplicateCV(d.id), () => p.onDeleteCV(d.id),
              (n) => p.onRenameCV(d.id, n), p.cvDocs.length > 1))}
          </div>
        </section>

        <section aria-labelledby="dash-covers">
 <div className="flex items-center justify-between mb-3">
 <h3 id="dash-covers" className="font-extrabold text-slate-900 dark:text-white">{bn ? `কভার লেটার (${p.coverDocs.length})` : `Cover Letters (${p.coverDocs.length})`}</h3>
 <button onClick={p.onNewCover} className="rg-btn-primary px-3.5 py-2 min-h-[40px] rounded-md text-xs font-bold inline-flex items-center gap-1"><Plus className="w-4 h-4" />{bn ? 'নতুন লেটার' : 'New letter'}</button>
          </div>
 <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
 {p.coverDocs.map((d) => card(d, d.id === p.activeCoverId, <Mail className="w-5 h-5" />,
              [d.data.role, d.data.company].filter(Boolean).join(' · ') || (bn ? 'পদ/কোম্পানি দেওয়া হয়নি' : 'No role/company yet'),
              () => p.onOpenCover(d.id), () => p.onDuplicateCover(d.id), () => p.onDeleteCover(d.id),
              (n) => p.onRenameCover(d.id, n), p.coverDocs.length > 1))}
          </div>
        </section>

        <section aria-labelledby="dash-tools">
 <h3 id="dash-tools" className="font-extrabold text-slate-900 dark:text-white mb-3">{bn ? 'আরও টুল' : 'More tools'}</h3>
 <div className="grid sm:grid-cols-3 gap-3">
            {([
 ['id-creator', <CreditCard key="i" className="w-5 h-5" />, bn ? 'স্টুডেন্ট / কর্মী আইডি কার্ড' : 'Student / Employee ID Card'],
 ['certificate-maker', <ScrollText key="c" className="w-5 h-5" />, bn ? 'সার্টিফিকেট মেকার' : 'Certificate Maker'],
 ['skill-badges', <Award key="b" className="w-5 h-5" />, bn ? 'স্কিল ব্যাজ' : 'Skill Badges'],
            ] as [AppTab, React.ReactNode, string][]).map(([tab, icon, label]) => (
 <button key={tab} onClick={() => p.onGoTab(tab)} className="rg-card p-4 text-left flex items-center gap-3 transition min-h-[64px]">
 <span className="rg-logo w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0">{icon}</span>
 <span className="font-bold text-sm text-slate-900 dark:text-white">{label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
