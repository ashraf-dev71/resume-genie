import React, { useRef, useEffect } from 'react';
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

import { ShieldAlert, Lock, Code, X, Check } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/i18n';

interface DisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const DisclaimerModal: React.FC<DisclaimerModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const t = TRANSLATIONS[lang];
  const panelRef = useModalA11y(isOpen, onClose);
  if (!isOpen) return null;

  return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 rg-modal-backdrop" role="dialog" aria-modal="true" aria-label={t.legal.title} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panelRef} tabIndex={-1}
 className="relative w-full max-w-2xl rg-modal-panel rounded-lg overflow-hidden outline-none"
      >
        {/* Header */}
 <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] bg-[var(--rg-bg-soft)]/50 dark:bg-[var(--rg-surface-2)]/40">
 <div className="flex items-center gap-3">
 <div className="p-2 rounded-xl bg-gray-100 dark:bg-gray-950/60 text-gray-600 dark:text-gray-400">
 <ShieldAlert className="w-5 h-5" />
            </div>
 <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.legal.title}
            </h3>
          </div>
          <button type="button" aria-label={t.legal.closeBtn}
            onClick={onClose}
 className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-[var(--rg-hover-solid)] dark:hover:bg-slate-800 transition"
          >
 <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
 <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-sm text-slate-600 dark:text-slate-300">
          
          {/* Mandatory Usage Disclaimer */}
 <div className="p-4 rounded-xl bg-gray-50/80 dark:bg-gray-950/30 border border-gray-200/80 dark:border-gray-900/40 space-y-2">
 <div className="flex items-center gap-2 font-semibold text-gray-800 dark:text-gray-300 text-sm">
 <ShieldAlert className="w-4 h-4 shrink-0 text-gray-600 dark:text-gray-400" />
              <span>{t.legal.usageDisclaimerTitle}</span>
            </div>
 <p className="leading-relaxed text-gray-900/90 dark:text-gray-200/90 text-xs sm:text-sm font-medium">
              "{t.legal.usageDisclaimer}"
            </p>
          </div>

          {/* Privacy Policy */}
 <div className="p-4 rounded-xl bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/50 border border-[var(--rg-border)]/70 dark:border-[var(--rg-border-strong)]/60 space-y-2">
 <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-sm">
 <Lock className="w-4 h-4 text-[#0f7b6c] dark:text-[#4dab9a]" />
              <span>{t.legal.privacyTitle}</span>
            </div>
 <p className="leading-relaxed text-xs sm:text-sm">
              {t.legal.privacyPolicy}
            </p>
 <div className="pt-2 flex flex-wrap gap-2 text-xs">
 <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-green-100/70 dark:bg-green-950/60 text-green-800 dark:text-green-300 font-medium">
 <Check className="w-3 h-3" /> {lang === 'bn' ? 'কোনো রিমোট ডেটাবেস নেই' : 'No Remote Database'}
              </span>
 <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-green-100/70 dark:bg-green-950/60 text-green-800 dark:text-green-300 font-medium">
 <Check className="w-3 h-3" /> {lang === 'bn' ? 'সার্ভারে কোনো ট্র্যাকিং নেই' : 'Zero Server Tracking'}
              </span>
 <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-green-100/70 dark:bg-green-950/60 text-green-800 dark:text-green-300 font-medium">
 <Check className="w-3 h-3" /> {lang === 'bn' ? 'শুধু ব্রাউজারে সেভ' : 'Pure Browser Storage'}
              </span>
            </div>
          </div>

          {/* Licensing */}
 <div className="p-4 rounded-xl bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/50 border border-[var(--rg-border)]/70 dark:border-[var(--rg-border-strong)]/60 space-y-2">
 <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white text-sm">
 <Code className="w-4 h-4 text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)]" />
              <span>{t.legal.licensingTitle}</span>
            </div>
 <p className="leading-relaxed text-xs sm:text-sm">
              {t.legal.licensing}
            </p>
          </div>

        </div>

        {/* Footer */}
 <div className="flex items-center justify-end px-6 py-4 border-t border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] bg-[var(--rg-bg-soft)]/50 dark:bg-[var(--rg-surface-2)]/40">
          <button type="button" data-autofocus
            onClick={onClose}
 className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold rg-btn-primary text-white shadow-sm transition"
          >
 <Check className="w-4 h-4" />
            <span>{t.legal.closeBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
