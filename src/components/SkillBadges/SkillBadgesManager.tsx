import React, { useEffect, useRef, useState } from 'react';
import { 
  Award, 
  Plus, 
  ExternalLink, 
  Trash2, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  Cloud,
  Server,
  Code,
  Shield,
  BookOpen
} from 'lucide-react';
import { SkillBadge, Language } from '../../types';
import { TRANSLATIONS } from '../../data/i18n';
import { INITIAL_SKILL_BADGES } from '../../data/initialData';

interface SkillBadgesManagerProps {
  badges: SkillBadge[];
  onChange: (updated: SkillBadge[]) => void;
  onSyncWithCV: () => void;
  lang: Language;
}

export const SkillBadgesManager: React.FC<SkillBadgesManagerProps> = ({
  badges,
  onChange,
  onSyncWithCV,
  lang,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newBadge, setNewBadge] = useState<Partial<SkillBadge>>({
    title: '',
    provider: 'Google',
    credentialId: '',
    verificationUrl: '',
    issueDate: '',
    level: 'Specialist',
    showOnCV: false,
  });

  const t = TRANSLATIONS[lang];
  const bn = lang === 'bn';
  const [notice, setNotice] = useState('');
  const pendingSyncRef = useRef(false);
  const syncRef = useRef(onSyncWithCV); syncRef.current = onSyncWithCV;
  // App's sync reads its badges state, so call it AFTER the badges prop
  // updates (calling it in the same tick would sync the stale list).
  useEffect(() => {
    if (!pendingSyncRef.current) return;
    pendingSyncRef.current = false;
    syncRef.current();
  }, [badges]);
  const changeAndSync = (updated: SkillBadge[], msg: string) => {
    pendingSyncRef.current = true;
    onChange(updated);
    setNotice(msg);
  };
  const syncedMsg = bn ? 'সিভিতে সিঙ্ক হয়েছে ✓' : 'Synced to your CV ✓';
  const levelBn: Record<string,string> = { Beginner: 'শিক্ষানবিশ', Intermediate: 'মাঝারি', Advanced: 'উন্নত', Specialist: 'বিশেষজ্ঞ', Expert: 'দক্ষ' };

  const popularPresets: Omit<SkillBadge, 'id'>[] = [
    {
      title: 'Google Cloud Professional Cloud Architect',
      provider: 'Google',
      iconType: 'cloud',
      credentialId: '',
      verificationUrl: '',
      issueDate: '',
      level: 'Specialist',
      showOnCV: false,
    },
    {
      title: 'AWS Certified Solutions Architect - Associate',
      provider: 'AWS',
      iconType: 'server',
      credentialId: '',
      verificationUrl: '',
      issueDate: '',
      level: 'Advanced',
      showOnCV: false,
    },
    {
      title: 'Meta Front-End Developer Professional Certificate',
      provider: 'Meta',
      iconType: 'code',
      credentialId: '',
      verificationUrl: '',
      issueDate: '',
      level: 'Specialist',
      showOnCV: false,
    },
    {
      title: 'Microsoft Certified: Azure Fundamentals (AZ-900)',
      provider: 'Microsoft',
      iconType: 'shield',
      credentialId: '',
      verificationUrl: '',
      issueDate: '',
      level: 'Intermediate',
      showOnCV: false,
    },
    {
      title: 'DeepLearning.AI Machine Learning Specialization',
      provider: 'Coursera',
      iconType: 'book',
      credentialId: '',
      verificationUrl: '',
      issueDate: '',
      level: 'Advanced',
      showOnCV: false,
    },
    {
      title: 'Harvard CS50: Introduction to Computer Science',
      provider: 'Harvard',
      iconType: 'book',
      credentialId: '',
      verificationUrl: '',
      issueDate: '',
      level: 'Intermediate',
      showOnCV: false,
    }
  ];

  const handleAddPreset = (preset: Omit<SkillBadge, 'id'>) => {
    if (badges.some((b) => b.title.trim().toLowerCase() === preset.title.trim().toLowerCase() && b.provider === preset.provider)) {
      setNotice(bn ? 'এই ব্যাজ আগেই যোগ করা আছে' : 'That badge is already added');
      return;
    }
    const item: SkillBadge = {
      ...preset,
      id: `badge-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
    };
    changeAndSync([...badges, item], bn ? 'নমুনা ব্যাজ যোগ হয়েছে — নিজের আইডি/লিংক/তারিখ বসান, তারপর সিভিতে দেখান চালু করুন' : 'Sample badge added — add your own ID/link/date, then turn on Show on CV');
  };

  const handleCreateBadge = () => {
    if (!newBadge.title) return;
    const item: SkillBadge = {
      id: `badge-${Date.now()}`,
      title: newBadge.title || 'Certified Specialist',
      provider: (newBadge.provider as any) || 'Google',
      iconType: 'cloud',
      credentialId: newBadge.credentialId || '',
      verificationUrl: newBadge.verificationUrl || '',
      issueDate: newBadge.issueDate || '',
      level: (newBadge.level as any) || 'Specialist',
      showOnCV: newBadge.showOnCV ?? true,
    };
    if (badges.some((b) => b.title.trim().toLowerCase() === item.title.trim().toLowerCase() && b.provider === item.provider)) {
      setNotice(bn ? 'এই ব্যাজ আগেই যোগ করা আছে' : 'That badge is already added');
      return;
    }
    changeAndSync([...badges, item], syncedMsg);
    setIsAdding(false);
    setNewBadge({
      title: '',
      provider: 'Google',
      credentialId: '',
      verificationUrl: '',
      issueDate: '',
      level: 'Specialist',
      showOnCV: true,
    });
  };

  const toggleShowOnCV = (id: string) => {
    changeAndSync(badges.map((b) => (b.id === id ? { ...b, showOnCV: !b.showOnCV } : b)), syncedMsg);
  };

  const deleteBadge = (id: string) => {
    const badge = badges.find((b) => b.id === id);
    if (!window.confirm(bn ? `"${badge?.title ?? ''}" ব্যাজটি মুছে ফেলবেন? সিভি থেকেও সরবে।` : `Delete "${badge?.title ?? ''}"? It will also be removed from your CV.`)) return;
    changeAndSync(badges.filter((b) => b.id !== id), syncedMsg);
  };

  const getProviderBadgeColor = (provider: string) => {
    switch (provider) {
      case 'Google': return 'bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] border-[var(--rg-border)] dark:border-[var(--rg-border)]';
      case 'AWS': return 'bg-gray-50 dark:bg-gray-950/60 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-800';
      case 'Microsoft': return 'bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] border-[var(--rg-border)] dark:border-[var(--rg-border)]';
      case 'Meta': return 'bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] border-[var(--rg-border)] dark:border-[var(--rg-border)]';
      case 'Harvard': return 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800';
      default: return 'bg-green-50 dark:bg-green-950/60 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800';
    }
  };

  return (
 <div className="flex-1 overflow-y-auto p-4 sm:p-8 max-w-5xl mx-auto w-full space-y-6">
      
      {/* Header Banner */}
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rg-card rounded-lg">
        <div>
 <div className="flex items-center gap-2.5">
 <div className="p-2 rounded-xl bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)]">
 <Award className="w-5 h-5" />
            </div>
 <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.skillBadges.title}
            </h2>
          </div>
 <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t.skillBadges.subtitle}
          </p>
        </div>

 <div className="flex items-center gap-2">
          <button type="button"
            onClick={() => { onSyncWithCV(); setNotice(syncedMsg); }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl rg-icon-btn text-xs font-semibold transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{bn ? 'সিভিতে সিঙ্ক করুন' : 'Sync to CV'}</span>
          </button>
          <button
            onClick={() => setIsAdding(true)}
 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl rg-btn-primary text-white text-xs font-semibold shadow-xs transition"
          >
 <Plus className="w-4 h-4" />
            <span>{t.skillBadges.addBadge}</span>
          </button>
        </div>
      </div>

      {notice && <div role="status" aria-live="polite" className="px-4 py-2.5 rounded-lg bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 text-xs font-semibold text-green-800 dark:text-green-300">{notice}</div>}

      {/* Quick Add Popular Badges Carousel / Grid */}
 <div className="rg-card rounded-lg p-5 space-y-3">
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
 <Sparkles className="w-4 h-4 text-gray-500" />
            <span>{t.skillBadges.presetBadges}</span>
          </span>
 <span className="text-[11px] text-slate-400">{bn ? 'নমুনা — নিজের সনদ আইডি, লিংক ও তারিখ বসাতে হবে' : 'Samples — add your own credential ID, link and date'}</span>
        </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {popularPresets.map((preset, idx) => (
            <button type="button" disabled={badges.some((b) => b.title === preset.title && b.provider === preset.provider)}
              key={idx}
              onClick={() => handleAddPreset(preset)}
 className="p-3 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]/70 hover:border-[#d4af37] dark:hover:border-[#b8912a] bg-[var(--rg-bg-soft)]/60 dark:bg-[var(--rg-surface-2)]/40 text-left transition group hover:shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
            >
 <div className="flex items-center justify-between mb-1">
 <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${getProviderBadgeColor(preset.provider)}`}>
                  {preset.provider}
                </span>
 <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-[var(--rg-accent)]" />
              </div>
 <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1 group-hover:text-[var(--rg-accent)] transition">
                {preset.title}
              </h4>
 <span className="text-[10px] text-slate-400 block mt-0.5">{bn ? (levelBn[preset.level] ?? preset.level) : preset.level} • {bn ? 'নমুনা' : 'Sample'}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Add Custom Badge Modal / Form Drawer */}
      {isAdding && (
 <div className="rg-card rounded-lg p-5 !border-[var(--rg-accent)]/60 space-y-4 animate-in fade-in">
 <div className="flex items-center justify-between">
 <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              {bn ? 'নিজের সনদ / ব্যাজ যোগ করুন' : 'Add Your Credential / Badge'}
            </h3>
            <button
              onClick={() => setIsAdding(false)}
 className="text-xs text-slate-400 hover:text-slate-600"
            >
              {t.actions.cancel}
            </button>
          </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
 <div className="sm:col-span-2">
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{bn ? 'সনদের নাম' : 'Credential Name'}</label>
              <input
                type="text"
                placeholder={bn ? 'যেমন: AWS Certified DevOps Engineer' : 'e.g. AWS Certified DevOps Engineer - Professional'}
                value={newBadge.title}
                onChange={(e) => setNewBadge({ ...newBadge, title: e.target.value })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{bn ? 'প্রদানকারী প্রতিষ্ঠান' : 'Provider / Issuer'}</label>
              <select
                value={newBadge.provider}
                onChange={(e) => setNewBadge({ ...newBadge, provider: e.target.value as any })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
              >
                {['Google', 'Microsoft', 'AWS', 'Coursera', 'Meta', 'Harvard', 'IBM', 'Other'].map((p) => (
                  <option key={p} value={p}>{p === 'Other' && bn ? 'অন্যান্য' : p}</option>
                ))}
              </select>
            </div>

            <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{bn ? 'দক্ষতার স্তর' : 'Competency Level'}</label>
              <select
                value={newBadge.level}
                onChange={(e) => setNewBadge({ ...newBadge, level: e.target.value as any })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
              >
                {['Beginner', 'Intermediate', 'Advanced', 'Specialist', 'Expert'].map((l) => (
                  <option key={l} value={l}>{bn ? (levelBn[l] ?? l) : l}</option>
                ))}
              </select>
            </div>

            <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{bn ? 'সনদ আইডি' : 'Credential ID'}</label>
              <input
                type="text"
                placeholder={bn ? 'যেমন: CERT-994821' : 'e.g. CERT-994821'}
                value={newBadge.credentialId}
                onChange={(e) => setNewBadge({ ...newBadge, credentialId: e.target.value })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{bn ? 'পাওয়ার তারিখ / সাল' : 'Issue Date / Year'}</label>
              <input type="text" placeholder={bn ? 'যেমন: ২০২৫ / জানুয়ারি ২০২৫' : 'e.g. 2025 / Jan 2025'} value={newBadge.issueDate}
                onChange={(e) => setNewBadge({ ...newBadge, issueDate: e.target.value })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white" />
            </div>
            <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{bn ? 'যাচাইয়ের লিংক' : 'Public Verification URL'}</label>
              <input
                type="text"
                placeholder={bn ? 'যেমন: https://credly.com/your-badge' : 'https://credly.com/your-badge'}
                value={newBadge.verificationUrl}
                onChange={(e) => setNewBadge({ ...newBadge, verificationUrl: e.target.value })}
 className="w-full px-3 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </div>

 <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[var(--rg-surface-2)]">
            <button
              onClick={() => setIsAdding(false)}
 className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700"
            >
              {t.actions.cancel}
            </button>
            <button
              onClick={handleCreateBadge}
 className="px-4 py-1.5 rg-btn-primary text-white rounded-lg text-xs font-semibold shadow-xs"
            >
              {bn ? 'সনদ যোগ করুন' : 'Add Credential'}
            </button>
          </div>
        </div>
      )}

      {/* User's Badges Showcase */}
 <div className="space-y-3">
 <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
          {bn ? `আপনার ব্যাজ (${badges.length}টি)` : `Your Badges (${badges.length})`}
        </span>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {badges.map((badge) => (
            <div
              key={badge.id}
 className="p-4 rg-card rounded-lg flex flex-col justify-between space-y-3 hover:shadow-md transition"
            >
 <div className="flex items-start justify-between gap-3">
 <div className="flex items-start gap-3">
 <div className="w-10 h-10 rounded-xl bg-[var(--rg-hover-solid)] dark:bg-[var(--rg-surface-2)] flex items-center justify-center shrink-0">
 <ShieldCheck className="w-5 h-5 text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)]" />
                  </div>
                  <div>
 <div className="flex items-center gap-1.5">
 <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${getProviderBadgeColor(badge.provider)}`}>
                        {badge.provider}
                      </span>
 <span className="text-[10px] text-slate-400">{bn ? (levelBn[badge.level] ?? badge.level) : badge.level}</span>
                    </div>
 <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                      {badge.title}
                    </h4>
 <span className="text-[11px] font-mono text-slate-500 block mt-0.5">
                      {badge.credentialId ? `${bn ? 'আইডি' : 'ID'}: ${badge.credentialId}` : (bn ? 'আইডি দেওয়া হয়নি' : 'No credential ID yet')}{badge.issueDate ? ` • ${badge.issueDate}` : ''}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => deleteBadge(badge.id)}
 className="p-1 text-slate-400 hover:text-red-500 rounded"
                  title={t.actions.delete}
                >
 <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Bottom Actions */}
 <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-xs">
                <button
                  onClick={() => toggleShowOnCV(badge.id)}
 className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium text-[11px] transition ${
                    badge.showOnCV
                      ? 'bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300 border border-green-200 dark:border-green-800'
                      : 'bg-[var(--rg-hover-solid)] text-slate-500 dark:bg-[var(--rg-surface-2)]'
                  }`}
                >
 <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{badge.showOnCV ? (bn ? 'সিভিতে দেখাবে' : 'Displayed on CV') : (bn ? 'সিভিতে লুকানো' : 'Hidden from CV')}</span>
                </button>

                {badge.verificationUrl && (
                  <a
                    href={badge.verificationUrl}
                    target="_blank"
                    rel="noreferrer"
 className="flex items-center gap-1 text-[11px] text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] hover:underline font-medium"
                  >
                    <span>{bn ? 'যাচাই করুন' : 'Verify'}</span>
 <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
