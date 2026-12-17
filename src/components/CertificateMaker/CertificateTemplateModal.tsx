import React, { useState, useMemo, useRef, useEffect } from 'react';
/** Focus trap + Escape + focus restore for modal dialogs. */
function useModalA11y(isOpen: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    const focusables = () => (Array.from(panelRef.current?.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])') ?? []) as HTMLElement[])
      .filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);
    const timer = setTimeout(() => {
      const f = focusables();
      (f.find((el) => el.dataset.autofocus !== undefined) || f[0] || panelRef.current)?.focus();
    }, 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); }
      if (e.key === 'Tab') {
        const f = focusables(); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => { clearTimeout(timer); document.removeEventListener('keydown', onKey, true); prev?.focus?.(); };
  }, [isOpen]);
  return panelRef;
}

import { 
  X, 
  Search, 
  Award, 
  Check, 
  ShieldCheck,
  Layers,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { CertificateTemplate, CertificateData, CertificateLayoutType, Language } from '../../types';
import { CERTIFICATE_TEMPLATES, CERTIFICATE_CATEGORIES, resolveCertificateTemplate } from '../../data/certificateTemplates';

interface CertificateTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTemplateId?: string;
  selectedTemplateId?: string;
  currentData?: CertificateData;
  lang?: Language;
  onSelectTemplate: (template: CertificateTemplate) => void;
}

const getTemplateLayoutType = (template: CertificateTemplate): CertificateLayoutType => {
  if (template.layoutType) return template.layoutType;
  if (template.borderStyle === 'vintage-guilloche' || template.borderStyle === 'ornate-crest' || template.borderStyle === 'double-gold') {
    return 'classic-royal';
  }
  if (template.borderStyle === 'modern-geometric') return 'modern-bauhaus';
  if (template.borderStyle === 'ribbon-frame') return 'corporate-sash';
  if (template.borderStyle === 'cyber-bracket') return 'cyber-matrix';
  if (template.category === 'participation') return 'youth-achievement';
  if (template.category === 'appreciation') return 'botanical-ivy';
  if (template.category === 'sports') return 'sports-championship';
  if (template.borderStyle === 'minimalist-line') return 'minimalist-monoline';
  return 'classic-royal';
};

export const CertificateTemplateModal: React.FC<CertificateTemplateModalProps> = ({
  isOpen,
  onClose,
  currentTemplateId,
  selectedTemplateId,
  currentData,
  lang = 'en' as Language,
  onSelectTemplate,
}) => {
  const bn = lang === 'bn';
  const activeTemplateId = currentTemplateId ?? selectedTemplateId;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredTemplates = useMemo(() => {
    return [...CERTIFICATE_TEMPLATES].sort((a, b) => Number(b.recommended || false) - Number(a.recommended || false)).filter((tpl) => {
      const matchCategory = selectedCategory === 'all' || tpl.category === selectedCategory || (selectedCategory === 'bangladesh' && tpl.bangladesh) || tpl.tags.includes(selectedCategory);
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.title.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) || (tpl.nameBn ?? '').includes(searchQuery) || (tpl.descriptionBn ?? '').includes(searchQuery) ||
        tpl.tags.some((t) => t.toLowerCase().includes(q));
      return matchCategory && matchSearch;
    });
  }, [searchQuery, selectedCategory]);

  const panelRef = useModalA11y(isOpen, onClose);

  if (!isOpen) return null;

  return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 rg-modal-backdrop" role="dialog" aria-modal="true" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panelRef} tabIndex={-1}
 className="relative w-full max-w-5xl h-[90vh] rg-modal-panel rounded-lg flex flex-col overflow-hidden outline-none"
      >
        {/* Header */}
 <div className="px-6 py-4 border-b border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] flex flex-wrap items-center justify-between gap-4 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface)]/80">
 <div className="flex items-center gap-3">
 <div className="p-2.5 rounded-xl bg-gray-500 text-white shadow-md">
 <Award className="w-5 h-5" />
            </div>
            <div>
 <div className="flex items-center gap-2">
 <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  {bn ? 'সার্টিফিকেট টেমপ্লেট' : 'Certificate Templates'}
                </h3>
 <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-gray-100 dark:bg-gray-950 text-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-800 font-mono">
                  {bn ? `${CERTIFICATE_TEMPLATES.length}টি ধরন` : `${CERTIFICATE_TEMPLATES.length} Styles`}
                </span>
              </div>
 <p className="text-xs text-slate-500 dark:text-slate-400">
                {bn ? 'স্কুল, কলেজ, মাদ্রাসা, কোর্স ও ক্রীড়ার জন্য A4 আনুভূমিক সার্টিফিকেট। বাংলা সার্টিফিকেট বাছলে ভাষা বাংলা হবে।' : 'A4 landscape certificates for school, college, madrasa, courses and sports. The Bangla template sets language to বাংলা.'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
 className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-[var(--rg-hover-solid)] dark:hover:bg-slate-800 transition"
            title={bn ? 'বন্ধ করুন' : 'Close modal'} aria-label={bn ? 'বন্ধ করুন' : 'Close'}
          >
 <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar & Search */}
 <div className="p-4 sm:px-6 border-b border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] bg-white dark:bg-[var(--rg-surface)]/60 space-y-3">
 <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
 <div className="relative flex-1 max-w-md">
 <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input data-autofocus
                type="text"
                placeholder={bn ? 'শিক্ষা, কোর্স, সম্মাননা বা ক্রীড়া সার্টিফিকেট খুঁজুন...' : 'Search academic, course, honors, or sports certificates...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
 className="w-full pl-10 pr-4 py-2 bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)]/80 border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
 className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                >
                  {bn ? 'মুছুন' : 'Clear'}
                </button>
              )}
            </div>

 <div className="text-xs text-slate-500 flex items-center gap-1.5 font-mono">
 <Sparkles className="w-3.5 h-3.5 text-gray-500" />
              <span>{bn ? 'A4 আনুভূমিক • 297 × 210 mm প্রস্তুত' : 'A4 Landscape • 297 × 210 mm Ready'}</span>
            </div>
          </div>

          {/* Category Tabs */}
 <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-medium no-scrollbar">
            {CERTIFICATE_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
 className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer ${
                    isSelected
                      ? 'bg-gray-600 text-white font-semibold shadow-xs'
                      : 'bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)]/80 text-slate-600 dark:text-slate-400 hover:bg-[var(--rg-border)] dark:hover:bg-slate-700'
                  }`}
                >
                  {bn ? cat.labelBn : cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Templates Grid Canvas */}
 <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[var(--rg-bg-soft)] dark:bg-[#0a1128]/50">
          {filteredTemplates.length === 0 ? (
 <div className="flex flex-col items-center justify-center h-64 text-center">
 <Layers className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
 <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">{bn ? 'কোনো সার্টিফিকেট পাওয়া যায়নি' : 'No certificates found'}</h4>
 <p className="text-xs text-slate-400 mt-1 max-w-xs">
                {bn ? 'অন্য শব্দ দিয়ে খুঁজুন বা বিভাগ বদলে দেখুন।' : 'Try searching for another keyword or switching categories.'}
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
 className="mt-4 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:underline"
              >
                {bn ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}
              </button>
            </div>
          ) : (
 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map((template) => {
                const isCurrent = resolveCertificateTemplate(activeTemplateId).id === template.id;
                return (
                  <button type="button" aria-pressed={isCurrent}
                    key={template.id}
                    onClick={() => {
                      const customTitle = currentData?.title && !CERTIFICATE_TEMPLATES.some((t) => t.title === currentData.title);
                      if (customTitle && currentData.title !== template.title &&
                          !window.confirm(bn ? 'এই টেমপ্লেট বসালে আপনার নিজের শিরোনাম বদলে যাবে। চালিয়ে যাবেন?' : 'This template will replace your custom title. Continue?')) return;
                      const layoutType = getTemplateLayoutType(template);
                      onSelectTemplate({
                        ...template,
                        layoutType,
                      });
                      onClose();
                    }}
 className={`group relative text-left w-full rounded-lg border p-4 bg-white dark:bg-[var(--rg-surface)] cursor-pointer transition-all duration-200 hover:shadow-sm ${
                      isCurrent
                        ? 'border-gray-500 ring-2 ring-gray-500/20 shadow-md'
                        : 'border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] hover:border-gray-300 dark:hover:border-gray-700'
                    }`}
                  >
                    {/* Miniature Certificate Preview Frame */}
                    <div 
 className="h-28 w-full rounded-xl overflow-hidden relative p-3 flex flex-col justify-between mb-3 border-4 shadow-xs"
                      style={{
                        borderColor: template.primaryColor,
                        backgroundColor: template.backgroundColor || '#fffdf7',
                      }}
                    >
                      {/* Inner Decorative Frame Border */}
                      <div 
 className="absolute inset-1.5 border pointer-events-none opacity-60"
                        style={{ borderColor: template.primaryColor }}
                      />

 <div className="flex justify-between items-start relative z-10">
                        <span 
 className="text-[9px] font-bold tracking-wider uppercase truncate max-w-[170px]"
                          style={{ color: template.primaryColor }}
                        >
                          {template.headerText}
                        </span>
                        <span 
 className="text-[8px] font-bold px-1.5 py-0.5 rounded-md text-white"
                          style={{ backgroundColor: template.secondaryColor }}
                        >
                          {bn ? (CERTIFICATE_CATEGORIES.find((c) => c.id === template.category)?.labelBn ?? template.category) : template.category}
                        </span>
                      </div>

 <div className="text-center my-auto relative z-10">
                        <h5 
 className="text-xs font-serif font-bold tracking-wide uppercase truncate px-2"
                          style={{ color: template.primaryColor }}
                        >
                          {template.title}
                        </h5>
                        <div 
 className="w-16 h-0.5 mx-auto mt-1 rounded-full" 
                          style={{ backgroundColor: template.secondaryColor }} 
                        />
                      </div>

 <div className="flex justify-between items-end relative z-10 text-[8px] text-slate-400">
                        <span>{bn ? 'সিল' : 'Seal'}: {template.sealType.replace('-', ' ')}</span>
 <div className="flex items-center gap-1">
                          <span 
 className="w-2.5 h-2.5 rounded-full" 
                            style={{ backgroundColor: template.primaryColor }} 
                          />
                          <span 
 className="w-2.5 h-2.5 rounded-full" 
                            style={{ backgroundColor: template.secondaryColor }} 
                          />
                        </div>
                      </div>

                      {/* Active Indicator */}
                      {isCurrent && (
 <div className="absolute top-2 right-2 p-1 rounded-full bg-gray-500 text-white shadow-md z-20">
 <Check className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>

                    {/* Information */}
 <div className="space-y-1.5">
 <div className="flex items-center justify-between">
 <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-gray-600 dark:group-hover:text-gray-400 transition">
                          {bn ? (template.nameBn ?? template.name) : template.name}
                        </h4>
 <span className="text-[10px] font-mono text-gray-600 dark:text-gray-400 font-semibold uppercase">
                          {(template.layoutType || getTemplateLayoutType(template)).replace('-', ' ')}
                        </span>
                      </div>

 <p className="text-[11px] font-semibold text-gray-700 dark:text-gray-400 leading-relaxed">
                        {template.recommended ? '★ ' : ''}{bn ? template.bestForBn : template.bestForEn}
                      </p>
 <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        {bn ? (template.descriptionBn ?? template.description) : template.description}
                      </p>

 <div className="pt-2 flex flex-wrap gap-1">
                        {template.tags.slice(0, 3).map((tag, idx) => (
                          <span 
                            key={idx} 
 className="text-[9px] font-medium px-2 py-0.5 rounded-md bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] text-slate-600 dark:text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

 <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-[11px]">
 <span className="text-slate-400 font-serif capitalize">
                          Font: {template.fontPairing.replace('-', ' ')}
                        </span>
 <span className="font-semibold text-gray-600 dark:text-gray-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                          {isCurrent ? (bn ? 'বর্তমান' : 'Current') : (bn ? 'টেমপ্লেট ব্যবহার করুন' : 'Use Template')}
 <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
 <div className="px-6 py-3 border-t border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] flex items-center justify-between text-xs bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface)]/80 text-slate-500">
          <span>{bn ? `${CERTIFICATE_TEMPLATES.length}টির মধ্যে ${filteredTemplates.length}টি টেমপ্লেট দেখাচ্ছে` : `Showing ${filteredTemplates.length} of ${CERTIFICATE_TEMPLATES.length} Certificate Templates`}</span>
          <button
            onClick={onClose}
 className="px-4 py-2 rounded-xl font-semibold text-slate-700 dark:text-slate-300 hover:bg-[var(--rg-border)] dark:hover:bg-slate-800 transition"
          >
            {bn ? 'সম্পন্ন' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
