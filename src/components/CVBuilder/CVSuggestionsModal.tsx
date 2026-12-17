import React, { useState } from 'react';
import { Sparkles, Plus, Copy, Check, X, Briefcase, BookOpen } from 'lucide-react';
import { Language } from '../../types';
import { ROLE_SUGGESTIONS, RoleSuggestion } from '../../data/suggestions';
import { TRANSLATIONS } from '../../data/i18n';

interface CVSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplySummary: (summaryText: string) => void;
  onAddBulletPoint: (bulletText: string) => void;
  /** Second arg: localized category name for a newly created category. */
  onAddSkills: (skills: string[], categoryName?: string) => void;
  lang: Language;
  /** CV output language: inserted summary/bullets follow this. */
  cvLanguage?: Language;
}

export const CVSuggestionsModal: React.FC<CVSuggestionsModalProps> = ({
  isOpen,
  onClose,
  onApplySummary,
  onAddBulletPoint,
  onAddSkills,
  lang,
  cvLanguage = 'en',
}) => {
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentRole = ROLE_SUGGESTIONS[selectedRoleIndex] || ROLE_SUGGESTIONS[0];
  const t = TRANSLATIONS[lang];
  const bn = lang === 'bn';

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyError(null);
      setCopiedIndex(id);
      setTimeout(() => setCopiedIndex(null), 1800);
    } catch {
      // Never claim success when the clipboard write failed.
      setCopiedIndex(null);
      setCopyError(id);
      setTimeout(() => setCopyError(null), 2500);
    }
  };

  const flashAdded = (id: string) => {
    setAddedId(id);
    setTimeout(() => setAddedId((cur) => (cur === id ? null : cur)), 2000);
  };

  const handleInsertSummary = (text: string) => {
    if (!window.confirm(bn
      ? 'এই সারসংক্ষেপ বসালে আপনার বর্তমান সারসংক্ষেপ বদলে যাবে। চালিয়ে যাবেন?'
      : 'Inserting this will replace your current summary. Continue?')) return;
    onApplySummary(text);
    onClose();
  };

  return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 rg-modal-backdrop" role="dialog" aria-modal="true">
      <div 
 className="w-full max-w-4xl max-h-[90vh] rg-modal-panel rounded-lg flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
 <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40">
 <div className="flex items-center gap-2.5">
 <div className="p-2 rounded-xl bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)]">
 <Sparkles className="w-5 h-5" />
            </div>
            <div>
 <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {bn ? 'পদ অনুযায়ী স্মার্ট সাজেশন' : 'Role-Based Smart Suggestions'}
              </h3>
 <p className="text-xs text-slate-500 dark:text-slate-400">
                {bn ? 'আপনার লক্ষ্য পদের জন্য তৈরি বুলেট পয়েন্ট ও সারসংক্ষেপ। লেখা বসবে সিভির ভাষায়।' : 'Ready bullet points and summaries for your target role. Text is inserted in your CV language.'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label={t.actions.close}
 className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-[var(--rg-hover-solid)] dark:hover:bg-slate-800"
          >
 <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Layout */}
 <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Roles Sidebar */}
 <div className="w-full md:w-64 max-h-44 md:max-h-none shrink-0 border-b md:border-b-0 md:border-r border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] p-3 space-y-1 overflow-y-auto bg-[var(--rg-bg-soft)]/50 dark:bg-[var(--rg-surface)]/40">
 <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 block mb-2">
              {bn ? 'পদ বাছুন' : 'Select Job Role'}
            </span>
            {ROLE_SUGGESTIONS.map((role, idx) => (
              <button
                key={role.roleId}
                onClick={() => setSelectedRoleIndex(idx)}
 className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2 ${
                  selectedRoleIndex === idx
                    ? 'bg-[var(--rg-accent)] text-white shadow-xs font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-[var(--rg-border)]/60 dark:hover:bg-slate-800'
                }`}
              >
                {role.roleId.startsWith('bd-') ? (
 <span className="shrink-0 text-xs">🇧🇩</span>
                ) : (
 <Briefcase className="w-3.5 h-3.5 shrink-0" />
                )}
 <span className="truncate">{bn ? role.titleBn : role.title}</span>
              </button>
            ))}
          </div>

          {/* Suggestions Content Area */}
 <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 min-w-0">
            {/* Header info */}
 <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[var(--rg-surface-2)]">
              <div>
 <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {bn ? currentRole.titleBn : currentRole.title}
                </h4>
 <span className="text-xs text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] font-medium">
                  {bn ? currentRole.categoryBn : currentRole.category}
                </span>
              </div>

              {/* Add all recommended skills button */}
              <button
                onClick={() => {
                  onAddSkills(currentRole.recommendedSkills,
                    cvLanguage === 'bn' ? 'প্রধান দক্ষতা' : 'Core Competencies');
                  flashAdded('skills');
                }}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] hover:bg-[var(--rg-accent-soft)] border border-[var(--rg-border)] dark:border-[var(--rg-border)]"
              >
 <Plus className="w-3.5 h-3.5" />
                <span>{addedId === 'skills'
                  ? (bn ? 'দক্ষতা যোগ হয়েছে ✓' : 'Skills added ✓')
                  : (bn ? `প্রস্তাবিত দক্ষতা যোগ করুন (${currentRole.recommendedSkills.length})` : `Add Recommended Skills (${currentRole.recommendedSkills.length})`)}</span>
              </button>
            </div>

            {/* Recommended Skills Pills */}
 <div className="space-y-2">
 <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
 <BookOpen className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
                {bn ? 'গুরুত্বপূর্ণ ATS কীওয়ার্ড:' : 'High-Impact ATS Keywords:'}
              </span>
 <div className="flex flex-wrap gap-1.5">
                {currentRole.recommendedSkills.map((skill, i) => (
                  <span
                    key={i}
 className="px-2.5 py-1 text-xs rounded-md bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] text-slate-700 dark:text-slate-300 border border-[var(--rg-border)]/80 dark:border-[var(--rg-border-strong)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Professional Summaries Section */}
 <div className="space-y-3">
 <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {bn ? 'প্রস্তাবিত পেশাদার সারসংক্ষেপ:' : 'Recommended Professional Summaries:'}
              </span>
              {currentRole.summaries.map((summaryObj, i) => {
                const text = cvLanguage === 'bn' ? summaryObj.bn : summaryObj.en;
                const copyId = `summary-${i}`;
                return (
                  <div
                    key={i}
 className="p-3.5 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] bg-[var(--rg-bg-soft)]/60 dark:bg-[var(--rg-surface-2)]/40 space-y-2 group hover:border-[#d4af37] transition"
                  >
 <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                      "{text}"
                    </p>
 <div className="flex items-center justify-end gap-2 pt-1 border-t border-[var(--rg-border)]/60 dark:border-[var(--rg-border-strong)]/60">
                      <button
                        onClick={() => handleCopy(text, copyId)}
 className="flex items-center gap-1 px-2.5 py-1 rounded text-[11px] text-slate-600 dark:text-slate-400 hover:bg-[var(--rg-border)]/70 dark:hover:bg-slate-700"
                      >
 {copiedIndex === copyId ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedIndex === copyId ? (bn ? 'কপি হয়েছে' : 'Copied') : copyError === copyId ? (bn ? 'কপি হয়নি — আবার চেষ্টা করুন' : 'Copy failed — try again') : (bn ? 'কপি' : 'Copy')}</span>
                      </button>
                      <button
                        onClick={() => handleInsertSummary(text)}
 className="flex items-center gap-1 px-3 py-1 rounded text-[11px] font-semibold rg-btn-primary text-white shadow-xs"
                      >
 <Check className="w-3 h-3" />
                        <span>{bn ? 'সিভির সারসংক্ষেপে বসান' : 'Insert into CV Summary'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Achievement Bullet Points */}
 <div className="space-y-3">
 <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {bn ? 'সংখ্যাসহ অর্জনের বুলেট পয়েন্ট:' : 'Quantified Achievement Bullet Points:'}
              </span>
              {currentRole.bulletPoints.map((bp, i) => {
                const text = cvLanguage === 'bn' ? bp.bn : bp.en;
                const copyId = `bullet-${i}`;
                return (
                  <div
                    key={i}
 className="p-3 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] bg-[var(--rg-bg-soft)]/60 dark:bg-[var(--rg-surface-2)]/40 flex items-start justify-between gap-3 group hover:border-[#d4af37] transition"
                  >
 <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      • {text}
                    </p>
 <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleCopy(text, copyId)}
 className="p-1 rounded text-slate-500 hover:bg-[var(--rg-border)] dark:hover:bg-slate-700"
                        title={copyError === copyId ? (bn ? 'কপি হয়নি' : 'Copy failed') : (bn ? 'কপি করুন' : 'Copy to clipboard')}
                        aria-label={copyError === copyId ? (bn ? 'কপি হয়নি' : 'Copy failed') : (bn ? 'কপি করুন' : 'Copy to clipboard')}
                      >
 {copiedIndex === copyId ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => {
                          onAddBulletPoint(text);
                          flashAdded(copyId);
                        }}
 className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-[var(--rg-accent)] hover:text-white transition"
                      >
 <Plus className="w-3 h-3" />
                        <span>{addedId === copyId ? (bn ? 'যোগ হয়েছে ✓' : 'Added ✓') : (bn ? 'বুলেট যোগ করুন' : 'Add Bullet')}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
 <div className="px-6 py-3 border-t border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 flex justify-end">
          <button
            onClick={onClose}
 className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300"
          >
            {t.actions.close}
          </button>
        </div>
      </div>
    </div>
  );
};
