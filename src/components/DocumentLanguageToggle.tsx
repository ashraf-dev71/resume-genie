import React from 'react';
import { Language } from '../types';

interface Props {
  /** Website UI language — labels of this control follow it. */
  uiLang: Language;
  /** Document output language — everything printed follows this. */
  value: Language;
  onChange: (lang: Language) => void;
  labelEn: string;
  labelBn: string;
}

/**
 * One clear document-language choice, deliberately separate from the
 * website UI language toggle in the navbar. English | বাংলা segmented
 * control; switching re-renders every printed heading/label instantly.
 */
export const DocumentLanguageToggle: React.FC<Props> = ({ uiLang, value, onChange, labelEn, labelBn }) => {
  const bn = uiLang === 'bn';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
        {bn ? labelBn : labelEn}
      </span>
      <div
        role="group"
        aria-label={bn ? labelBn : labelEn}
        className="inline-flex rounded-md border border-[#e9e9e7] dark:border-[#3a3a3a] bg-[#f7f7f5] dark:bg-[#202020] p-0.5"
      >
        {(['en', 'bn'] as Language[]).map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={value === l}
            onClick={() => onChange(l)}
            className={`px-3 py-1.5 min-h-[36px] rounded text-xs font-bold transition ${
              value === l
                ? 'bg-[#2383e2] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-[#efefed] dark:hover:bg-[#2f2f2f]'
            }`}
          >
            {l === 'en' ? 'English' : 'বাংলা'}
          </button>
        ))}
      </div>
      <span className="text-[11px] text-slate-400">
        {bn
          ? 'ওয়েবসাইটের ভাষা থেকে আলাদা — শুধু ডকুমেন্টের সব শিরোনাম/লেবেল বদলাবে'
          : 'Separate from website language — changes every heading/label in the document'}
      </span>
    </div>
  );
};
