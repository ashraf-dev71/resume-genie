import React, { useState } from 'react';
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
    issueDate: '2024',
    level: 'Specialist',
    showOnCV: true,
  });

  const t = TRANSLATIONS[lang];
  const bn = lang === 'bn';
  const levelBn: Record<string,string> = { Beginner: 'শিক্ষানবিশ', Intermediate: 'মাঝারি', Advanced: 'উন্নত', Specialist: 'বিশেষজ্ঞ', Expert: 'দক্ষ' };

  const popularPresets: Omit<SkillBadge, 'id'>[] = [
    {
      title: 'Google Cloud Professional Cloud Architect',
      provider: 'Google',
      iconType: 'cloud',
      credentialId: 'GCP-PCA-2024',
      verificationUrl: 'https://cloud.google.com/certification',
      issueDate: '2024',
      level: 'Specialist',
      showOnCV: true,
    },
    {
      title: 'AWS Certified Solutions Architect - Associate',
      provider: 'AWS',
      iconType: 'server',
      credentialId: 'AWS-SAA-9021',
      verificationUrl: 'https://aws.amazon.com/verification',
      issueDate: '2023',
      level: 'Advanced',
      showOnCV: true,
    },
    {
      title: 'Meta Front-End Developer Professional Certificate',
      provider: 'Meta',
      iconType: 'code',
      credentialId: 'META-FED-8841',
      verificationUrl: 'https://coursera.org/verify/meta',
      issueDate: '2023',
      level: 'Specialist',
      showOnCV: true,
    },
    {
      title: 'Microsoft Certified: Azure Fundamentals (AZ-900)',
      provider: 'Microsoft',
      iconType: 'shield',
      credentialId: 'MSFT-AZ900-3312',
      verificationUrl: 'https://learn.microsoft.com',
      issueDate: '2023',
      level: 'Intermediate',
      showOnCV: true,
    },
    {
      title: 'DeepLearning.AI Machine Learning Specialization',
      provider: 'Coursera',
      iconType: 'book',
      credentialId: 'COURSERA-ML-5521',
      verificationUrl: 'https://coursera.org/verify/ml',
      issueDate: '2024',
      level: 'Advanced',
      showOnCV: true,
    },
    {
      title: 'Harvard CS50: Introduction to Computer Science',
      provider: 'Harvard',
      iconType: 'book',
      credentialId: 'CS50x-2023-9912',
      verificationUrl: 'https://cs50.harvard.edu/certificates',
      issueDate: '2023',
      level: 'Intermediate',
      showOnCV: true,
    }
  ];

  const handleAddPreset = (preset: Omit<SkillBadge, 'id'>) => {
    const item: SkillBadge = {
      ...preset,
      id: `badge-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
    };
    onChange([...badges, item]);
  };

  const handleCreateBadge = () => {
    if (!newBadge.title) return;
    const item: SkillBadge = {
      id: `badge-${Date.now()}`,
      title: newBadge.title || 'Certified Specialist',
      provider: (newBadge.provider as any) || 'Google',
      iconType: 'cloud',
      credentialId: newBadge.credentialId || 'ID-12345',
      verificationUrl: newBadge.verificationUrl || 'https://verify.example.com',
      issueDate: newBadge.issueDate || '2024',
      level: (newBadge.level as any) || 'Specialist',
      showOnCV: newBadge.showOnCV ?? true,
    };
    onChange([...badges, item]);
    setIsAdding(false);
    setNewBadge({
      title: '',
      provider: 'Google',
      credentialId: '',
      verificationUrl: '',
      issueDate: '2024',
      level: 'Specialist',
      showOnCV: true,
    });
  };

  const toggleShowOnCV = (id: string) => {
    onChange(
      badges.map((b) => (b.id === id ? { ...b, showOnCV: !b.showOnCV } : b))
    );
  };

  const deleteBadge = (id: string) => {
    onChange(badges.filter((b) => b.id !== id));
  };

  const getProviderBadgeColor = (provider: string) => {
    switch (provider) {
      case 'Google': return 'bg-[#f0f6fc] dark:bg-[#1c2b3a] text-[#1a6fc4] dark:text-[#4a9be8] border-[#cfe3f5] dark:border-[#2c4a66]';
      case 'AWS': return 'bg-gray-50 dark:bg-gray-950/60 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-800';
      case 'Microsoft': return 'bg-[#f0f6fc] dark:bg-[#1c2b3a] text-[#1a6fc4] dark:text-[#4a9be8] border-[#cfe3f5] dark:border-[#2c4a66]';
      case 'Meta': return 'bg-[#f0f6fc] dark:bg-[#1c2b3a] text-[#1a6fc4] dark:text-[#4a9be8] border-[#cfe3f5] dark:border-[#2c4a66]';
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
 <div className="p-2 rounded-xl bg-blue-100 dark:bg-[#1c2b3a] text-[#2383e2] dark:text-[#4a9be8]">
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
          <button
            onClick={() => setIsAdding(true)}
 className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl rg-btn-primary text-white text-xs font-semibold shadow-xs transition"
          >
 <Plus className="w-4 h-4" />
            <span>{t.skillBadges.addBadge}</span>
          </button>
        </div>
      </div>

      {/* Quick Add Popular Badges Carousel / Grid */}
 <div className="rg-card rounded-lg p-5 space-y-3">
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
 <Sparkles className="w-4 h-4 text-gray-500" />
            <span>{t.skillBadges.presetBadges}</span>
          </span>
 <span className="text-[11px] text-slate-400">{bn ? 'এক ক্লিকে যাচাই করা সনদ যোগ করুন' : '1-Click to add verified credentials'}</span>
        </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {popularPresets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handleAddPreset(preset)}
 className="p-3 rounded-xl border border-[#e9e9e7] dark:border-[#3a3a3a]/70 hover:border-blue-400 dark:hover:border-blue-600 bg-[#f7f7f5]/60 dark:bg-[#2f2f2f]/40 text-left transition group hover:shadow-xs"
            >
 <div className="flex items-center justify-between mb-1">
 <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${getProviderBadgeColor(preset.provider)}`}>
                  {preset.provider}
                </span>
 <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#2383e2]" />
              </div>
 <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1 group-hover:text-[#2383e2] transition">
                {preset.title}
              </h4>
 <span className="text-[10px] text-slate-400 block mt-0.5">{bn ? (levelBn[preset.level] ?? preset.level) : preset.level} • {preset.issueDate}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Add Custom Badge Modal / Form Drawer */}
      {isAdding && (
 <div className="rg-card rounded-lg p-5 !border-[#2383e2]/60 space-y-4 animate-in fade-in">
 <div className="flex items-center justify-between">
 <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              {bn ? 'যাচাই করা সনদ / ব্যাজ যোগ করুন' : 'Add Verified Credential / Badge'}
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
 className="w-full px-3 py-1.5 bg-[#f7f7f5] dark:bg-[#2f2f2f] border border-[#e9e9e7] dark:border-[#3a3a3a] rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{bn ? 'প্রদানকারী প্রতিষ্ঠান' : 'Provider / Issuer'}</label>
              <select
                value={newBadge.provider}
                onChange={(e) => setNewBadge({ ...newBadge, provider: e.target.value as any })}
 className="w-full px-3 py-1.5 bg-[#f7f7f5] dark:bg-[#2f2f2f] border border-[#e9e9e7] dark:border-[#3a3a3a] rounded-lg text-slate-900 dark:text-white"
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
 className="w-full px-3 py-1.5 bg-[#f7f7f5] dark:bg-[#2f2f2f] border border-[#e9e9e7] dark:border-[#3a3a3a] rounded-lg text-slate-900 dark:text-white"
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
 className="w-full px-3 py-1.5 bg-[#f7f7f5] dark:bg-[#2f2f2f] border border-[#e9e9e7] dark:border-[#3a3a3a] rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{bn ? 'যাচাইয়ের লিংক' : 'Public Verification URL'}</label>
              <input
                type="text"
                placeholder={bn ? 'যেমন: https://credly.com/your-badge' : 'https://credly.com/your-badge'}
                value={newBadge.verificationUrl}
                onChange={(e) => setNewBadge({ ...newBadge, verificationUrl: e.target.value })}
 className="w-full px-3 py-1.5 bg-[#f7f7f5] dark:bg-[#2f2f2f] border border-[#e9e9e7] dark:border-[#3a3a3a] rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </div>

 <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#2f2f2f]">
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
          {bn ? `আপনার যাচাই করা ব্যাজ (${badges.length}টি)` : `Your Verified Showcase (${badges.length} Badges)`}
        </span>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {badges.map((badge) => (
            <div
              key={badge.id}
 className="p-4 rg-card rounded-lg flex flex-col justify-between space-y-3 hover:shadow-md transition"
            >
 <div className="flex items-start justify-between gap-3">
 <div className="flex items-start gap-3">
 <div className="w-10 h-10 rounded-xl bg-[#f1f1ef] dark:bg-[#2f2f2f] flex items-center justify-center shrink-0">
 <ShieldCheck className="w-5 h-5 text-[#2383e2] dark:text-[#4a9be8]" />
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
                      {bn ? 'আইডি' : 'ID'}: {badge.credentialId}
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
 <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-[#2f2f2f] text-xs">
                <button
                  onClick={() => toggleShowOnCV(badge.id)}
 className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium text-[11px] transition ${
                    badge.showOnCV
                      ? 'bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300 border border-green-200 dark:border-green-800'
                      : 'bg-[#f1f1ef] text-slate-500 dark:bg-[#2f2f2f]'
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
 className="flex items-center gap-1 text-[11px] text-[#2383e2] dark:text-[#4a9be8] hover:underline font-medium"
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
