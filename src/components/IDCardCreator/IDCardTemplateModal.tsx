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
  Sparkles, 
  Check, 
  CreditCard,
  Layers,
  ArrowRight
} from 'lucide-react';
import { IDCardTemplate, StudentIDData, IDCardDesignType, Language } from '../../types';
import { localizeBadgeText } from '../../lib/idCardLabels';
import { ID_CARD_TEMPLATES, ID_CARD_CATEGORIES, resolveIDTemplate } from '../../data/idCardTemplates';

interface IDCardTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTemplateId?: string;
  selectedTemplateId?: string;
  currentData?: StudentIDData;
  lang?: Language;
  onSelectTemplate: (template: IDCardTemplate) => void;
}

const getTemplateDesignType = (template: IDCardTemplate): IDCardDesignType => {
  if (template.designType) return template.designType;
  if (template.bgPattern === 'circuit' || template.category === 'modern') return 'tech-silicon';
  if (template.headerStyle === 'split-vertical' || template.layout === 'horizontal') return 'horizontal-dualcol';
  if (template.category === 'medical') return 'medical-emergency';
  if (template.category === 'event') return 'conference-vip';
  if (template.category === 'school' || template.category === 'university') return 'university-classic';
  if (template.headerStyle === 'slanted' || template.name.toLowerCase().includes('athletic')) return 'sports-athletic';
  if (template.headerStyle === 'badge-top' || template.name.toLowerCase().includes('cyber')) return 'cyber-keycard';
  return 'executive-smartchip';
};

export const IDCardTemplateModal: React.FC<IDCardTemplateModalProps> = ({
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
  const [layoutFilter, setLayoutFilter] = useState<'all' | 'vertical' | 'horizontal'>('all');

  const filteredTemplates = useMemo(() => {
    return [...ID_CARD_TEMPLATES].sort((a, b) => Number(b.recommended || false) - Number(a.recommended || false)).filter((tpl) => {
      const matchCategory = selectedCategory === 'all' || tpl.category === selectedCategory || (selectedCategory === 'bangladesh' && tpl.bangladesh);
      const matchLayout = layoutFilter === 'all' || tpl.layout === layoutFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.badgeText.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) || (tpl.nameBn ?? '').includes(searchQuery) || (tpl.descriptionBn ?? '').includes(searchQuery);
      return matchCategory && matchLayout && matchSearch;
    });
  }, [searchQuery, selectedCategory, layoutFilter]);

  const panelRef = useModalA11y(isOpen, onClose);

  if (!isOpen) return null;

  return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 rg-modal-backdrop" role="dialog" aria-modal="true" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panelRef} tabIndex={-1}
 className="relative w-full max-w-5xl h-[90vh] rg-modal-panel rounded-lg flex flex-col overflow-hidden outline-none"
      >
        {/* Modal Header */}
 <div className="px-6 py-4 border-b border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] flex flex-wrap items-center justify-between gap-4 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface)]/80">
 <div className="flex items-center gap-3">
 <div className="p-2.5 rounded-xl bg-[var(--rg-accent)] text-white shadow-md">
 <CreditCard className="w-5 h-5" />
            </div>
            <div>
 <div className="flex items-center gap-2">
 <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                  {bn ? 'আইডি কার্ড টেমপ্লেট' : 'ID Card Templates'}
                </h3>
 <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] border border-[var(--rg-border)] dark:border-[var(--rg-border)] font-mono">
                  {bn ? `${ID_CARD_TEMPLATES.length}টি ডিজাইন` : `${ID_CARD_TEMPLATES.length} Designs`}
                </span>
              </div>
 <p className="text-xs text-slate-500 dark:text-slate-400">
                {bn ? 'স্কুল, কলেজ, বিশ্ববিদ্যালয়, অফিস ও চিকিৎসা — সব ধরনের CR80 কার্ড ডিজাইন থেকে বাছুন। বাংলা আইডি কার্ড বাছলে কার্ডের ভাষা বাংলা হবে।' : 'School, college, university, office and medical CR80 designs. The Bangla ID template sets card language to বাংলা.'}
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
                placeholder={bn ? 'পদ, প্রতিষ্ঠান বা ধরন দিয়ে খুঁজুন...' : 'Search by role, university, tech, or style...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
 className="w-full pl-10 pr-4 py-2 bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)]/80 border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[var(--rg-accent)]"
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

            {/* Layout filter pills */}
 <div className="flex items-center gap-1.5 bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] p-1 rounded-xl text-xs font-semibold self-start sm:self-auto">
              <button
                onClick={() => setLayoutFilter('all')}
 className={`px-3 py-1.5 rounded-lg transition ${
                  layoutFilter === 'all'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {bn ? 'সব লেআউট' : 'All Layouts'}
              </button>
              <button
                onClick={() => setLayoutFilter('vertical')}
 className={`px-3 py-1.5 rounded-lg transition ${
                  layoutFilter === 'vertical'
                    ? 'bg-white dark:bg-slate-700 text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {bn ? 'খাড়া (পোর্ট্রেট)' : 'Vertical (Portrait)'}
              </button>
              <button
                onClick={() => setLayoutFilter('horizontal')}
 className={`px-3 py-1.5 rounded-lg transition ${
                  layoutFilter === 'horizontal'
                    ? 'bg-white dark:bg-slate-700 text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {bn ? 'আনুভূমিক (ল্যান্ডস্কেপ)' : 'Horizontal (Landscape)'}
              </button>
            </div>
          </div>

          {/* Category Tabs */}
 <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-medium no-scrollbar">
            {ID_CARD_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
 className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--rg-accent)] text-white font-semibold shadow-xs'
                      : 'bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)]/80 text-slate-600 dark:text-slate-400 hover:bg-[var(--rg-border)] dark:hover:bg-slate-700'
                  }`}
                >
                  {bn ? cat.labelBn : cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Template Grid Canvas */}
 <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[var(--rg-bg-soft)] dark:bg-[#0a1128]/50">
          {filteredTemplates.length === 0 ? (
 <div className="flex flex-col items-center justify-center h-64 text-center">
 <Layers className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
 <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">{bn ? 'কোনো টেমপ্লেট পাওয়া যায়নি' : 'No templates found'}</h4>
 <p className="text-xs text-slate-400 mt-1 max-w-xs">
                {bn ? 'অন্য শব্দ দিয়ে খুঁজুন বা বিভাগ বদলে দেখুন।' : 'Try searching for a different keyword or resetting the category filter.'}
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setLayoutFilter('all');
                }}
 className="mt-4 px-3 py-1.5 text-xs font-semibold text-[var(--rg-accent)] hover:underline"
              >
                {bn ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}
              </button>
            </div>
          ) : (
 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map((template) => {
                const isCurrent = resolveIDTemplate(activeTemplateId).id === template.id;
                return (
                  <button type="button" aria-pressed={isCurrent}
                    key={template.id}
                    onClick={() => {
                      const customBadge = currentData?.badgeText && !ID_CARD_TEMPLATES.some((t) => t.badgeText === currentData.badgeText);
                      if (customBadge && currentData.badgeText !== template.badgeText &&
                          !window.confirm(bn ? 'এই টেমপ্লেট বসালে আপনার নিজের ব্যাজ লেখা বদলে যাবে। চালিয়ে যাবেন?' : 'This template will replace your custom badge text. Continue?')) return;
                      const designType = getTemplateDesignType(template);
                      onSelectTemplate({
                        ...template,
                        designType,
                      });
                      onClose();
                    }}
 className={`group relative text-left w-full rounded-lg border p-4 bg-white dark:bg-[var(--rg-surface)] cursor-pointer transition-all duration-200 hover:shadow-sm ${
                      isCurrent
                        ? 'border-[#b8912a] dark:border-[var(--rg-accent)] ring-2 ring-[var(--rg-accent)]/20 shadow-md'
                        : 'border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] hover:border-[#d4af37] dark:hover:border-blue-700'
                    }`}
                  >
                    {/* Visual Card Representation */}
                    <div 
 className={`h-28 w-full rounded-xl overflow-hidden relative p-3 flex flex-col justify-between mb-3 text-white ${template.previewGradient}`}
                      style={{ backgroundColor: template.primaryColor }}
                    >
 <div className="flex justify-between items-start">
 <div className="flex items-center gap-1.5">
 <div className="w-2.5 h-2.5 rounded-full bg-white/70 animate-pulse" />
 <span className="text-[10px] font-bold tracking-widest uppercase opacity-90">
                            {bn ? (template.layout === 'vertical' ? 'খাড়া' : 'আনুভূমিক') : template.layout.toUpperCase()}
                          </span>
                        </div>
 <span className="text-[9px] font-semibold px-2 py-0.5 rounded-md bg-black/25">
                          {bn ? (ID_CARD_CATEGORIES.find((c) => c.id === template.category)?.labelBn ?? template.category) : template.category}
                        </span>
                      </div>

                      <div>
 <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-white/20 uppercase tracking-wider block w-fit mb-1">
                          {localizeBadgeText(template.badgeText, lang)}
                        </span>
 <div className="h-1 w-12 rounded-full" style={{ backgroundColor: template.accentColor}} />
                      </div>

                      {/* Active checkmark */}
                      {isCurrent && (
 <div className="absolute top-2 right-2 p-1 rounded-full bg-[var(--rg-accent)] text-white shadow-md">
 <Check className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>

                    {/* Metadata & Description */}
 <div className="space-y-1.5">
 <div className="flex items-center justify-between">
 <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[var(--rg-accent)] dark:group-hover:text-[var(--rg-gold-bright)] transition">
                          {bn ? (template.nameBn ?? template.name) : template.name}
                        </h4>
 <div className="flex items-center gap-1">
                          <span 
 className="w-3 h-3 rounded-full border border-white dark:border-[var(--rg-surface-2)] shadow-xs" 
                            style={{ backgroundColor: template.primaryColor }} 
                            title={bn ? 'প্রধান রঙ' : 'Primary Accent'}
                          />
                          <span 
 className="w-3 h-3 rounded-full border border-white dark:border-[var(--rg-surface-2)] shadow-xs" 
                            style={{ backgroundColor: template.secondaryColor }} 
                            title={bn ? 'দ্বিতীয় রঙ' : 'Secondary Accent'}
                          />
                        </div>
                      </div>

 <p className="text-[11px] font-semibold text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] leading-relaxed">
                        {template.recommended ? '★ ' : ''}{bn ? template.bestForBn : template.bestForEn}
                      </p>
 <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        {bn ? (template.descriptionBn ?? template.description) : template.description}
                      </p>

 <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-[11px]">
 <span className="text-slate-400 font-mono capitalize">
                          {bn ? 'ধরন' : 'Archetype'}: {(template.designType || getTemplateDesignType(template)).replace('-', ' ')}
                        </span>
 <span className="font-semibold text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                          {isCurrent ? (bn ? 'বর্তমান' : 'Current') : (bn ? 'বাছুন' : 'Select')}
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

        {/* Modal Footer */}
 <div className="px-6 py-3 border-t border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] flex items-center justify-between text-xs bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface)]/80 text-slate-500">
          <span>{bn ? `${ID_CARD_TEMPLATES.length}টির মধ্যে ${filteredTemplates.length}টি ডিজাইন দেখাচ্ছে` : `Showing ${filteredTemplates.length} of ${ID_CARD_TEMPLATES.length} ID Card Designs`}</span>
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
