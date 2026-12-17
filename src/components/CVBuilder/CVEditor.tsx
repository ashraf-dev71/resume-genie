import React, { useEffect, useRef, useState } from 'react';
import { 
  User, 
  Briefcase, 
  GraduationCap, 
  Code2, 
  FolderGit2, 
  Award, 
  Trophy, 
  Languages as LangIcon, 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  Upload, 
  Crop, 
  Layers, 
  RotateCcw,
  Palette,
  FileText
} from 'lucide-react';
import { 
  CVData, 
  Language, 
  ExperienceItem, 
  EducationItem, 
  SkillCategoryItem, 
  ProjectItem, 
  CertificationItem, 
  AwardItem, 
  LanguageItem, 
  CustomSection,
  CVFontFamily
} from '../../types';
import { TRANSLATIONS } from '../../data/i18n';
import { processUploadedImage } from '../../utils/helpers';
import { INITIAL_CV_DATA } from '../../data/initialData';
import { 
  BANGLADESHI_EDUCATION_PRESETS, 
  BANGLADESHI_JOB_PRESETS, 
  BANGLADESHI_UNIVERSITIES, 
  BANGLADESHI_BOARDS, 
  BANGLADESHI_COLLEGES, 
  BangladeshiJobPreset, 
  BangladeshiEducationPreset 
} from '../../data/bangladeshiData';
import { BD_DISTRICTS, BD_DIVISIONS, BD_BLOOD_GROUPS, BD_EDUCATION_PRESETS, bdPhoneHint, educationFromPreset } from '../../lib/bangladesh';
import { changeCvLanguage, parseSkillsInput, blankCustomSection, isMostlyEmptyCV } from '../../lib/wizard';
import { DocumentLanguageToggle } from '../DocumentLanguageToggle';

interface CVEditorProps {
  data: CVData;
  onChange: (updated: CVData) => void;
  onOpenCrop: (imageSrc: string) => void;
  onOpenSuggestions: () => void;
  onOpenTemplates: () => void;
  lang: Language;
  /** Guided wizard mode: only these accordion sections are shown, all open. */
  onlySections?: string[];
}

/** Comma-separated skills input with LOCAL text state: typing (incl.
 * spaces inside "Microsoft Word") is never re-parsed per keystroke.
 * Parses on blur or Enter; syncs from props only while not focused. */
const SkillsInput: React.FC<{
  skills: string[]; placeholder: string; onCommit: (skills: string[]) => void;
}> = ({ skills, placeholder, onCommit }) => {
  const [text, setText] = useState(skills.join(', '));
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setText(skills.join(', '));
  }, [skills]);
  const commit = () => {
    const parsed = parseSkillsInput(text);
    setText(parsed.join(', '));
    onCommit(parsed);
  };
  return (
    <input
      type="text"
      value={text}
      placeholder={placeholder}
      onFocus={() => { focused.current = true; }}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => { focused.current = false; commit(); }}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }}
      className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
    />
  );
};

export const CVEditor: React.FC<CVEditorProps> = ({
  data,
  onChange,
  onOpenCrop,
  onOpenSuggestions,
  onOpenTemplates,
  lang,
  onlySections,
}) => {
  const [openSection, setOpenSection] = useState<string>(onlySections?.[0] ?? 'profile');
  const showSection = (sec: string) => !onlySections || onlySections.includes(sec);
  const isOpen = (sec: string) => (onlySections ? onlySections.includes(sec) : openSection === sec);
  const [showBdJobPresets, setShowBdJobPresets] = useState(false);
  const [selectedBdJobCategory, setSelectedBdJobCategory] = useState<string>('All');
  const [showBdEduPresets, setShowBdEduPresets] = useState(false);
  const [selectedBdEduCategory, setSelectedBdEduCategory] = useState<string>('All');
  const t = TRANSLATIONS[lang];
  const bn = lang === 'bn';
  const cvLang: Language = data.outputLanguage === 'bn' ? 'bn' : 'en';
  const catBn: Record<string, string> = {
    All: 'সব', 'Banking & Finance': 'ব্যাংক ও অর্থ', 'RMG & Textile': 'গার্মেন্টস ও টেক্সটাইল',
    'Software & IT': 'সফটওয়্যার ও আইটি', 'NGO & Development': 'NGO ও উন্নয়ন', 'MFS & Telecom': 'মোবাইল ব্যাংকিং ও টেলিকম',
    'FMCG Sales & Marketing': 'বিক্রয় ও মার্কেটিং', 'Healthcare & Pharma': 'স্বাস্থ্য ও ফার্মা',
    'Teaching & Academia': 'শিক্ষকতা', 'Govt & Administration': 'সরকারি ও প্রশাসন',
    'Secondary (SSC)': 'মাধ্যমিক (SSC)', 'Higher Secondary (HSC)': 'উচ্চ মাধ্যমিক (HSC)',
    Diploma: 'ডিপ্লোমা', 'Bachelor / Honours': 'স্নাতক / অনার্স', 'Masters / Postgrad': 'স্নাতকোত্তর',
    'Medical & Health': 'মেডিকেল ও স্বাস্থ্য',
  };
  const catLabel = (cat: string) => (bn ? (catBn[cat] ?? cat) : cat);

  const toggleSection = (section: string) => {
    setOpenSection((prev) => (prev === section ? '' : section));
  };

  const pd = data.personalDetails || { fathersName:'', mothersName:'', dateOfBirth:'', nationality:'Bangladeshi', religion:'', maritalStatus:'', bloodGroup:'', presentAddress:'', permanentAddress:'', district:'', division:'' };
  const setPd = (field: string, value: string) =>
    onChange({ ...data, personalDetails: { ...pd, [field]: value } });
  const bdInput = 'w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white';
  const bdLabel = 'font-semibold text-slate-700 dark:text-slate-300 block mb-1';

  // Photo upload handler
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processUploadedImage(file, 500, 500);
      onChange({
        ...data,
        profile: { ...data.profile, photoUrl: dataUrl },
        showPhoto: true,
      });
      onOpenCrop(dataUrl);
    } catch (err) {
      console.error('Image upload error:', err);
    }
  };

  // Experience Handlers
  const addExperience = () => {
    const newItem: ExperienceItem = {
      id: `exp-${Date.now()}`,
      title: '',
      company: '',
      location: '',
      startDate: '',
      endDate: 'Present',
      current: true,
      bullets: [''],
    };
    onChange({ ...data, experiences: [...data.experiences, newItem] });
  };

  const updateExperience = (id: string, field: keyof ExperienceItem, value: any) => {
    onChange({
      ...data,
      experiences: data.experiences.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    });
  };

  const removeExperience = (id: string) => {
    onChange({
      ...data,
      experiences: data.experiences.filter((exp) => exp.id !== id),
    });
  };

  const addBangladeshiJobPreset = (preset: BangladeshiJobPreset) => {
    const newItem: ExperienceItem = {
      id: `exp-${Date.now()}`,
      title: preset.title,
      company: preset.company,
      location: preset.location,
      startDate: preset.startDate,
      endDate: preset.endDate,
      current: preset.current,
      bullets: [...(cvLang === 'bn' ? preset.bulletsBn : preset.bulletsEn)],
    };
    onChange({ ...data, experiences: [...data.experiences, newItem] });
  };

  const addExperienceBullet = (id: string) => {
    onChange({
      ...data,
      experiences: data.experiences.map((exp) =>
        exp.id === id ? { ...exp, bullets: [...exp.bullets, ''] } : exp
      ),
    });
  };

  const updateExperienceBullet = (id: string, idx: number, value: string) => {
    onChange({
      ...data,
      experiences: data.experiences.map((exp) =>
        exp.id === id
          ? {
              ...exp,
              bullets: exp.bullets.map((b, i) => (i === idx ? value : b)),
            }
          : exp
      ),
    });
  };

  const removeExperienceBullet = (id: string, idx: number) => {
    onChange({
      ...data,
      experiences: data.experiences.map((exp) =>
        exp.id === id
          ? {
              ...exp,
              bullets: exp.bullets.filter((_, i) => i !== idx),
            }
          : exp
      ),
    });
  };

  // Education Handlers
  const addEducation = () => {
    const newItem: EducationItem = {
      id: `edu-${Date.now()}`,
      institution: '',
      degree: '',
      field: '',
      location: '',
      startDate: '',
      endDate: '',
      grade: '',
      bullets: [],
    };
    onChange({ ...data, educations: [...data.educations, newItem] });
  };

  const updateEducation = (id: string, field: keyof EducationItem, value: any) => {
    onChange({
      ...data,
      educations: data.educations.map((edu) =>
        edu.id === id ? { ...edu, [field]: value } : edu
      ),
    });
  };

  const removeEducation = (id: string) => {
    onChange({
      ...data,
      educations: data.educations.filter((edu) => edu.id !== id),
    });
  };

  const addBangladeshiEduPreset = (preset: BangladeshiEducationPreset) => {
    // Only the exam/degree + field are real; institution, board, grade
    // and years stay EMPTY for the user to fill (placeholders hint) so
    // sample results can never be sent as the user's own.
    const newItem: EducationItem = {
      id: `edu-${Date.now()}`,
      institution: '',
      degree: preset.data.degree,
      field: preset.data.field,
      location: '',
      startDate: '',
      endDate: '',
      grade: '',
      bullets: [],
    };
    onChange({ ...data, educations: [...data.educations, newItem] });
  };

  // Skill Category Handlers
  const addSkillCategory = () => {
    const newItem: SkillCategoryItem = {
      id: `sc-${Date.now()}`,
      categoryName: '',
      skills: [],
    };
    onChange({ ...data, skillCategories: [...data.skillCategories, newItem] });
  };

  const updateSkillCategory = (id: string, field: keyof SkillCategoryItem, value: any) => {
    onChange({
      ...data,
      skillCategories: data.skillCategories.map((sc) =>
        sc.id === id ? { ...sc, [field]: value } : sc
      ),
    });
  };

  const removeSkillCategory = (id: string) => {
    onChange({
      ...data,
      skillCategories: data.skillCategories.filter((sc) => sc.id !== id),
    });
  };

  // Project Handlers
  const addProject = () => {
    const newItem: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: '',
      role: '',
      link: '',
      tools: '',
      description: '',
      bullets: [],
    };
    onChange({ ...data, projects: [...data.projects, newItem] });
  };

  const updateProject = (id: string, field: keyof ProjectItem, value: any) => {
    onChange({
      ...data,
      projects: data.projects.map((p) =>
        p.id === id ? { ...p, [field]: value } : p
      ),
    });
  };

  const removeProject = (id: string) => {
    onChange({
      ...data,
      projects: data.projects.filter((p) => p.id !== id),
    });
  };

  // Certification Handlers
  const addCertification = () => {
    const newItem: CertificationItem = {
      id: `cert-${Date.now()}`,
      name: '',
      issuer: '',
      issueDate: '',
      credentialId: '',
      url: '',
    };
    onChange({ ...data, certifications: [...data.certifications, newItem] });
  };

  const updateCertification = (id: string, field: keyof CertificationItem, value: string) => {
    onChange({
      ...data,
      certifications: data.certifications.map((c) =>
        c.id === id ? { ...c, [field]: value } : c
      ),
    });
  };

  const removeCertification = (id: string) => {
    onChange({
      ...data,
      certifications: data.certifications.filter((c) => c.id !== id),
    });
  };

  // Awards Handlers
  const addAward = () => {
    const newItem: AwardItem = {
      id: `aw-${Date.now()}`,
      title: '',
      issuer: '',
      year: '',
      description: '',
    };
    onChange({ ...data, awards: [...data.awards, newItem] });
  };

  const updateAward = (id: string, field: keyof AwardItem, value: string) => {
    onChange({
      ...data,
      awards: data.awards.map((a) =>
        a.id === id ? { ...a, [field]: value } : a
      ),
    });
  };

  const removeAward = (id: string) => {
    onChange({
      ...data,
      awards: data.awards.filter((a) => a.id !== id),
    });
  };

  // Languages Handlers
  const addLanguage = () => {
    const newItem: LanguageItem = {
      id: `lang-${Date.now()}`,
      language: '',
      proficiency: '',
    };
    onChange({ ...data, languages: [...data.languages, newItem] });
  };

  const updateLanguage = (id: string, field: keyof LanguageItem, value: string) => {
    onChange({
      ...data,
      languages: data.languages.map((l) =>
        l.id === id ? { ...l, [field]: value } : l
      ),
    });
  };

  const removeLanguage = (id: string) => {
    onChange({
      ...data,
      languages: data.languages.filter((l) => l.id !== id),
    });
  };

  // Custom Sections — blank start, fully editable/deletable
  const addCustomSection = () => {
    onChange({ ...data, customSections: [...(data.customSections || []), blankCustomSection()] });
  };
  const updateCustomSection = (id: string, patch: Partial<CustomSection>) => {
    onChange({
      ...data,
      customSections: (data.customSections || []).map((sec) => (sec.id === id ? { ...sec, ...patch } : sec)),
    });
  };
  const removeCustomSection = (id: string) => {
    onChange({ ...data, customSections: (data.customSections || []).filter((sec) => sec.id !== id) });
  };
  const updateCustomItem = (secId: string, itemId: string, patch: Partial<CustomSection['items'][number]>) => {
    onChange({
      ...data,
      customSections: (data.customSections || []).map((sec) => sec.id === secId
        ? { ...sec, items: sec.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) }
        : sec),
    });
  };
  const addCustomItem = (secId: string) => {
    onChange({
      ...data,
      customSections: (data.customSections || []).map((sec) => sec.id === secId
        ? { ...sec, items: [...sec.items, { id: `item-${Date.now()}`, heading: '', subheading: '', date: '', bullets: [''] }] }
        : sec),
    });
  };
  const removeCustomItem = (secId: string, itemId: string) => {
    onChange({
      ...data,
      customSections: (data.customSections || []).map((sec) => sec.id === secId
        ? { ...sec, items: sec.items.filter((i) => i.id !== itemId) }
        : sec),
    });
  };

  return (
 <div className="no-print flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 max-w-3xl mx-auto w-full">
      
      {/* Top Quick Actions Bar (advanced mode only) */}
 {!onlySections && (<div className="flex flex-wrap items-center justify-between gap-2 p-3 rg-card rounded-lg">
 <div className="flex items-center gap-2">
          <button
            onClick={onOpenTemplates}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold rg-btn-primary text-white shadow-xs transition cursor-pointer"
          >
 <Sparkles className="w-3.5 h-3.5" />
            <span>{t.actions.selectTemplate}</span>
          </button>

          <button
            onClick={onOpenSuggestions}
 className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] hover:bg-[var(--rg-accent-soft)] border border-[var(--rg-border)] dark:border-[var(--rg-border)] transition cursor-pointer"
          >
 <Sparkles className="w-3.5 h-3.5 text-[var(--rg-accent)]" />
            <span>{t.actions.smartSuggestions}</span>
          </button>
        </div>

 <div className="flex items-center gap-2">
          {/* Output Language Selector */}
 <DocumentLanguageToggle uiLang={lang} value={cvLang}
              onChange={(l) => onChange(changeCvLanguage(data, l, lang))}
              labelEn="CV Language / সিভির ভাষা" labelBn="সিভির ভাষা / CV Language" />

          <button
            onClick={() => {
              if (isMostlyEmptyCV(data) || window.confirm(bn
                ? 'নমুনা CV লোড করলে আপনার বর্তমান CV মুছে যাবে। চালিয়ে যাবেন?'
                : 'Loading the sample will replace your current CV. Continue?')) {
                onChange(INITIAL_CV_DATA);
              }
            }}
 className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:bg-[var(--rg-hover-solid)] dark:hover:bg-slate-800 hover:text-slate-700 transition"
            title={t.actions.loadSample}
          >
 <RotateCcw className="w-3.5 h-3.5" />
 <span className="hidden sm:inline">{t.actions.loadSample}</span>
          </button>
        </div>
      </div>

      )}

      {/* Accordion 1: Personal Details */}
      {showSection('profile') && (
 <div className="rg-card rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSection('profile')}
 className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-slate-900 dark:text-white hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800/50 transition"
        >
 <div className="flex items-center gap-2.5">
 <User className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{t.cvEditor.personalDetails}</span>
          </div>
 {isOpen('profile') ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {isOpen('profile') && (
 <div className="px-5 pb-5 pt-1 space-y-4 border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-xs">
            
            {/* Photo Upload & Crop Controls */}
 <div className="p-3 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/50 rounded-xl flex flex-wrap items-center justify-between gap-3 border border-[var(--rg-border)]/70 dark:border-[var(--rg-border-strong)]/60">
 <div className="flex items-center gap-3">
                {data.profile.photoUrl ? (
                  <img
                    src={data.profile.photoUrl}
                    alt={bn ? 'প্রোফাইল ছবি' : 'Profile'}
 className="w-12 h-12 rounded-full object-cover border-2 border-[var(--rg-accent)] shadow-xs"
                  />
                ) : (
 <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400">
 <User className="w-6 h-6" />
                  </div>
                )}
                <div>
 <span className="font-bold text-slate-900 dark:text-white block">{bn ? 'প্রোফাইল ছবি' : 'Profile Picture'}</span>
 <label className="text-[11px] text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] font-medium hover:underline cursor-pointer inline-flex items-center gap-1 mt-0.5">
 <Upload className="w-3 h-3" />
                    <span>{bn ? 'নতুন ছবি আপলোড করুন' : 'Upload New Photo'}</span>
 <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {data.profile.photoUrl && (
 <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenCrop(data.profile.photoUrl)}
 className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] text-slate-700 dark:text-slate-300 hover:bg-[var(--rg-bg-soft)] font-medium"
                  >
 <Crop className="w-3 h-3 text-[var(--rg-accent)]" />
                    <span>{t.actions.cropPhoto}</span>
                  </button>
                  <button
                    onClick={() => onChange({ ...data, showPhoto: !data.showPhoto })}
 className={`px-2.5 py-1 rounded-lg border font-medium transition ${
                      data.showPhoto
                        ? 'bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] border-[var(--rg-border)]'
                        : 'bg-[var(--rg-hover-solid)] text-slate-500 border-[var(--rg-border)]'
                    }`}
                  >
                    {data.showPhoto ? (bn ? 'সিভিতে দেখাবে' : 'Visible on CV') : (bn ? 'সিভিতে লুকানো' : 'Hidden on CV')}
                  </button>
                </div>
              )}
            </div>

            {/* Inputs Grid */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
 <label htmlFor="cv-fullName" className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t.cvEditor.fullName}</label>
                <input
                  type="text"
                  id="cv-fullName" autoComplete="name" placeholder={lang === 'bn' ? 'যেমন: মোঃ আরিফুল ইসলাম' : 'e.g. Md. Ariful Islam'} value={data.profile.fullName}
                  onChange={(e) => onChange({ ...data, profile: { ...data.profile, fullName: e.target.value } })}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div>
 <label htmlFor="cv-jobTitle" className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t.cvEditor.jobTitle}</label>
                <input
                  type="text"
                  id="cv-jobTitle" autoComplete="organization-title" value={data.profile.jobTitle}
                  onChange={(e) => onChange({ ...data, profile: { ...data.profile, jobTitle: e.target.value } })}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div>
 <label htmlFor="cv-email" className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t.cvEditor.email}</label>
                <input
                  type="email"
                  id="cv-email" autoComplete="email" value={data.profile.email}
                  onChange={(e) => onChange({ ...data, profile: { ...data.profile, email: e.target.value } })}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
                 />
                {data.profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.profile.email) && (
 <p role="alert" className="mt-1 text-[11px] text-gray-600 dark:text-gray-400">{lang === 'bn' ? 'ইমেইল ঠিকানা ঠিক আছে কিনা দেখুন (name@example.com)' : 'Check this email looks right (name@example.com)'}</p>
                )}
              </div>

              <div>
 <label htmlFor="cv-phone" className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t.cvEditor.phone}</label>
                <input
                  type="tel"
                  id="cv-phone" autoComplete="tel" placeholder="01712-345678" value={data.profile.phone}
                  onChange={(e) => onChange({ ...data, profile: { ...data.profile, phone: e.target.value } })}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
                 />
                {bdPhoneHint(data.profile.phone, lang) && (
 <p role="alert" className="mt-1 text-[11px] text-gray-600 dark:text-gray-400">{bdPhoneHint(data.profile.phone, lang)}</p>
                )}
              </div>

              <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t.cvEditor.location}</label>
                <input
                  type="text"
                  value={data.profile.location}
                  onChange={(e) => onChange({ ...data, profile: { ...data.profile, location: e.target.value } })}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t.cvEditor.website}</label>
                <input
                  type="text"
                  value={data.profile.website}
                  onChange={(e) => onChange({ ...data, profile: { ...data.profile, website: e.target.value } })}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t.cvEditor.linkedin}</label>
                <input
                  type="text"
                  value={data.profile.linkedin}
                  onChange={(e) => onChange({ ...data, profile: { ...data.profile, linkedin: e.target.value } })}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div>
 <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">{t.cvEditor.github}</label>
                <input
                  type="text"
                  value={data.profile.github}
                  onChange={(e) => onChange({ ...data, profile: { ...data.profile, github: e.target.value } })}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white"
                />
              </div>

            {/* Bangladesh personal details — all optional, full width */}
 <div className="sm:col-span-2 mt-2 p-3 rounded-xl bg-green-50/70 dark:bg-green-950/30 border border-green-200 dark:border-green-800/60 space-y-3">
 <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
 <span className="font-bold text-green-900 dark:text-green-200 block">🇧🇩 {lang === 'bn' ? 'ব্যক্তিগত তথ্য (বাংলাদেশি CV)' : 'Personal Details (Bangladesh CV)'}</span>
 <span className="text-[11px] text-green-700 dark:text-[#4dab9a]">
                    {lang === 'bn' ? 'সরকারি/ব্যাংক/NGO চাকরিতে এগুলো চায়। সবই ঐচ্ছিক — যা দিতে চান না, খালি রাখুন। NID নম্বর CV-তে দেবেন না।' : 'Govt/bank/NGO jobs in BD ask for these. All optional — leave blank what you do not want to share. Never put your NID number on a CV.'}
                  </span>
                </div>
                <button type="button" onClick={() => onChange({ ...data, showPersonalDetails: !data.showPersonalDetails })}
                  aria-pressed={Boolean(data.showPersonalDetails)}
 className={`px-3 py-2 min-h-[40px] rounded-lg border font-semibold ${data.showPersonalDetails ? 'bg-[#0f7b6c] text-white border-green-600' : 'bg-white dark:bg-[var(--rg-surface-2)] text-slate-500 border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]'}`}>
                  {data.showPersonalDetails ? (lang === 'bn' ? 'CV-তে দেখাবে ✓' : 'Shown on CV ✓') : (lang === 'bn' ? 'CV-তে লুকানো' : 'Hidden on CV')}
                </button>
              </div>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 <div><label className={bdLabel}>{lang === 'bn' ? 'পিতার নাম' :"Father's Name"}</label>
 <input type="text" value={pd.fathersName} onChange={(e) => setPd('fathersName', e.target.value)} placeholder={lang === 'bn' ? 'যেমন: মোঃ আব্দুল করিম' : 'e.g. Md. Abdul Karim'} className={bdInput} /></div>
 <div><label className={bdLabel}>{lang === 'bn' ? 'মাতার নাম' :"Mother's Name"}</label>
 <input type="text" value={pd.mothersName} onChange={(e) => setPd('mothersName', e.target.value)} placeholder={lang === 'bn' ? 'যেমন: ফাতেমা বেগম' : 'e.g. Fatema Begum'} className={bdInput} /></div>
 <div><label className={bdLabel}>{lang === 'bn' ? 'জন্ম তারিখ' : 'Date of Birth'}</label>
 <input type="text" value={pd.dateOfBirth} onChange={(e) => setPd('dateOfBirth', e.target.value)} placeholder={bn ? '১৫ মার্চ ১৯৯৮' : '15 March 1998'} className={bdInput} /></div>
 <div><label className={bdLabel}>{lang === 'bn' ? 'জাতীয়তা' : 'Nationality'}</label>
 <input type="text" value={pd.nationality} onChange={(e) => setPd('nationality', e.target.value)} placeholder={bn ? 'বাংলাদেশি' : 'Bangladeshi'} className={bdInput} /></div>
 <div><label className={bdLabel}>{lang === 'bn' ? 'ধর্ম (ঐচ্ছিক)' : 'Religion (optional)'}</label>
 <input type="text" value={pd.religion} onChange={(e) => setPd('religion', e.target.value)} placeholder={lang === 'bn' ? 'খালি রাখলেও চলবে' : 'You may leave this blank'} className={bdInput} /></div>
 <div><label className={bdLabel}>{lang === 'bn' ? 'বৈবাহিক অবস্থা (ঐচ্ছিক)' : 'Marital Status (optional)'}</label>
 <select value={pd.maritalStatus} onChange={(e) => setPd('maritalStatus', e.target.value)} className={bdInput}>
                    <option value="">{lang === 'bn' ? '— বেছে নিন / খালি রাখুন —' : '— Select / leave blank —'}</option>
                    <option value="Single">{lang === 'bn' ? 'অবিবাহিত' : 'Single'}</option>
                    <option value="Married">{lang === 'bn' ? 'বিবাহিত' : 'Married'}</option>
                  </select></div>
 <div><label className={bdLabel}>{lang === 'bn' ? 'রক্তের গ্রুপ (ঐচ্ছিক)' : 'Blood Group (optional)'}</label>
 <select value={pd.bloodGroup} onChange={(e) => setPd('bloodGroup', e.target.value)} className={bdInput}>
                    <option value="">{lang === 'bn' ? '— বেছে নিন / খালি রাখুন —' : '— Select / leave blank —'}</option>
                    {BD_BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select></div>
 <div><label className={bdLabel}>{lang === 'bn' ? 'জেলা' : 'District'}</label>
 <select value={pd.district} onChange={(e) => setPd('district', e.target.value)} className={bdInput}>
                    <option value="">{lang === 'bn' ? '— জেলা বেছে নিন —' : '— Select district —'}</option>
                    {BD_DISTRICTS.map((d) => <option key={d.en} value={d.en}>{lang === 'bn' ? `${d.bn} (${d.en})` : d.en}</option>)}
                  </select></div>
 <div><label className={bdLabel}>{lang === 'bn' ? 'বিভাগ' : 'Division'}</label>
 <select value={pd.division} onChange={(e) => setPd('division', e.target.value)} className={bdInput}>
                    <option value="">{lang === 'bn' ? '— বিভাগ বেছে নিন —' : '— Select division —'}</option>
                    {BD_DIVISIONS.map((d) => <option key={d.en} value={d.en}>{lang === 'bn' ? `${d.bn} (${d.en})` : d.en}</option>)}
                  </select></div>
 <div><label className={bdLabel}>{lang === 'bn' ? 'বর্তমান ঠিকানা' : 'Present Address'}</label>
 <input type="text" value={pd.presentAddress} onChange={(e) => setPd('presentAddress', e.target.value)} placeholder={lang === 'bn' ? 'যেমন: মিরপুর-১০, ঢাকা-১২১৬' : 'e.g. Mirpur-10, Dhaka-1216'} className={bdInput} /></div>
 <div className="sm:col-span-2"><label className={bdLabel}>{lang === 'bn' ? 'স্থায়ী ঠিকানা' : 'Permanent Address'}</label>
 <input type="text" value={pd.permanentAddress} onChange={(e) => setPd('permanentAddress', e.target.value)} placeholder={lang === 'bn' ? 'যেমন: গ্রাম: চরপাড়া, উপজেলা: সদর, জেলা: কুমিল্লা' : 'e.g. Village: Charpara, Upazila: Sadar, District: Cumilla'} className={bdInput} /></div>
              </div>
 <label className="flex items-center gap-2 text-[11px] font-semibold text-green-800 dark:text-green-300 cursor-pointer">
                <input type="checkbox" checked={Boolean(data.showDeclaration)}
 onChange={(e) => onChange({ ...data, showDeclaration: e.target.checked, declarationUserSet: true } as CVData)} className="w-4 h-4" />
                {lang === 'bn' ? 'শেষে ঘোষণা ও স্বাক্ষরের জায়গা দেখান (সরকারি/ব্যাংক CV-তে লাগে)' : 'Show declaration & signature line at the end (govt/bank CVs)'}
              </label>
            </div>
            </div>
          </div>
        )}
      </div>

      )}
      {/* Accordion 2: Professional Summary */}
      {showSection('summary') && (
 <div className="rg-card rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSection('summary')}
 className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-slate-900 dark:text-white hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800/50 transition"
        >
 <div className="flex items-center gap-2.5">
 <FileText className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{t.cvEditor.professionalSummary}</span>
          </div>
 {isOpen('summary') ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {isOpen('summary') && (
 <div className="px-5 pb-5 pt-1 space-y-2 border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-xs">
 <div className="flex justify-between items-center mb-1">
 <span className="text-slate-500">{bn ? 'আপনার মূল্য ও অর্জন নিয়ে ২-৩টি বাক্য:' : '2-3 sentences summarizing your value proposition and metrics:'}</span>
              <button
                onClick={onOpenSuggestions}
 className="flex items-center gap-1 text-[11px] font-semibold text-[var(--rg-accent)] dark:text-[var(--rg-gold-bright)] hover:underline"
              >
 <Sparkles className="w-3 h-3" />
                <span>{bn ? 'পদ অনুযায়ী সাজেশন নিন' : 'Get Role Suggestions'}</span>
              </button>
            </div>
            <textarea
              rows={4}
              value={data.summary}
              onChange={(e) => onChange({ ...data, summary: e.target.value })}
              placeholder={t.cvEditor.summaryPlaceholder}
 className="w-full px-3 py-2 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-lg text-slate-900 dark:text-white leading-relaxed"
            />
          </div>
        )}
      </div>

      )}
      {/* Accordion 3: Work Experience */}
      {showSection('experience') && (
 <div className="rg-card rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSection('experience')}
 className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-slate-900 dark:text-white hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800/50 transition"
        >
 <div className="flex items-center gap-2.5">
 <Briefcase className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{t.cvHeadings.experience} ({data.experiences.length})</span>
          </div>
 {isOpen('experience') ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {isOpen('experience') && (
 <div className="px-5 pb-5 pt-1 space-y-4 border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-xs">
            {/* Bangladeshi Job Presets Bar */}
 <div className="p-3 bg-green-50/70 dark:bg-green-950/40 rounded-xl border border-green-200 dark:border-green-800/60 space-y-2">
 <div className="flex items-center justify-between">
 <div className="flex items-center gap-2">
 <span className="text-base">🇧🇩</span>
                  <div>
 <span className="font-bold text-green-900 dark:text-green-200 text-xs block">
                      {bn ? 'বাংলাদেশি চাকরির নমুনা (ব্যাংক, গার্মেন্টস, আইটি, NGO)' : 'Bangladeshi Job Presets (Banking, RMG, IT, NGO)'}
                    </span>
 <span className="text-[11px] text-green-700 dark:text-[#4dab9a]">
                      {bn ? 'এক ক্লিকে নমুনা যোগ করুন — তারপর নিজের তথ্য দিয়ে বদলে নিন' : 'One-click sample — then replace it with your own information'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBdJobPresets(!showBdJobPresets)}
 className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#0f7b6c] hover:bg-[#0b5f54] text-white shadow-2xs transition flex items-center gap-1 cursor-pointer"
                >
 <Sparkles className="w-3 h-3" />
                  <span>{showBdJobPresets ? (bn ? 'লুকান' : 'Hide') : (bn ? 'নমুনা দেখুন' : 'Explore Presets')}</span>
                </button>
              </div>

              {showBdJobPresets && (
 <div className="pt-2 space-y-2.5 border-t border-green-200/60 dark:border-green-800/60">
                  {/* Category filters */}
 <div className="flex flex-wrap gap-1.5">
                    {['All', 'Banking & Finance', 'RMG & Textile', 'Software & IT', 'NGO & Development', 'MFS & Telecom', 'FMCG Sales & Marketing', 'Healthcare & Pharma', 'Teaching & Academia', 'Govt & Administration'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedBdJobCategory(cat)}
 className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                          selectedBdJobCategory === cat
                            ? 'bg-green-700 text-white font-bold shadow-xs'
                            : 'bg-white dark:bg-[var(--rg-surface-2)] text-slate-700 dark:text-slate-300 hover:bg-green-100/60 border border-green-200/80 dark:border-green-800'
                        }`}
                      >
                        {catLabel(cat)}
                      </button>
                    ))}
                  </div>

                  {/* Grid of presets */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                    {BANGLADESHI_JOB_PRESETS
                      .filter(p => selectedBdJobCategory === 'All' || p.category === selectedBdJobCategory)
                      .map((preset) => (
                        <div
                          key={preset.id}
 className="p-2.5 rounded-lg bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] flex flex-col justify-between hover:border-green-400 transition gap-2"
                        >
                          <div>
 <div className="flex items-start justify-between gap-1">
 <span className="font-bold text-slate-900 dark:text-white text-xs leading-tight">
                                {preset.title}
                              </span>
 <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-300 font-semibold shrink-0">
                                {catLabel(preset.category)}
                              </span>
                            </div>
 <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 font-medium">
                              🏢 {preset.company}
                            </div>
 <div className="text-[10px] text-slate-400 mt-0.5">
                              📍 {preset.location} • {preset.startDate} - {preset.endDate}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => addBangladeshiJobPreset(preset)}
 className="w-full py-1 px-2 rounded-md bg-[#0f7b6c] hover:bg-[#0b5f54] text-white font-semibold text-[11px] flex items-center justify-center gap-1 shadow-2xs cursor-pointer transition"
                          >
 <Plus className="w-3 h-3" />
                            <span>{bn ? '+ সিভিতে যোগ করুন' : '+ Add to CV'}</span>
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {data.experiences.map((exp, idx) => (
 <div key={exp.id} className="p-3.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]/60 space-y-3">
 <div className="flex items-center justify-between">
 <span className="font-bold text-slate-800 dark:text-slate-200">
                    #{idx + 1} {exp.title || (bn ? 'পদের নাম' : 'Job Position')} {exp.company ? `@ ${exp.company}` : ''}
                  </span>
                  <button
                    onClick={() => removeExperience(exp.id)}
 className="p-1 text-slate-400 hover:text-red-500 rounded"
                    title={t.actions.delete} aria-label={t.actions.delete}
                  >
 <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">{t.cvEditor.role}</label>
                    <input
                      type="text"
                      value={exp.title}
                      onChange={(e) => updateExperience(exp.id, 'title', e.target.value)}
                      placeholder={bn ? 'যেমন: সিনিয়র সফটওয়্যার ইঞ্জিনিয়ার' : 'e.g. Senior Software Engineer'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                    />
                  </div>
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">{t.cvEditor.company}</label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                      placeholder={bn ? 'যেমন: ব্র্যাক / গ্রামীণফোন' : 'e.g. Acme Corp'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                    />
                  </div>
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">{t.cvEditor.startDate}</label>
                    <input
                      type="text"
                      value={exp.startDate}
                      onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                      placeholder={bn ? 'যেমন: জানুয়ারি ২০২২' : 'e.g. Jan 2022'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                    />
                  </div>
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">{t.cvEditor.endDate}</label>
                    <input
                      type="text"
                      value={exp.endDate}
                      onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                      placeholder={bn ? 'যেমন: বর্তমান' : 'e.g. Present'}
                      disabled={exp.current}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md disabled:bg-[var(--rg-hover-solid)]"
                    />
                  </div>
                </div>

 <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`curr-${exp.id}`}
                    checked={exp.current}
                    onChange={(e) => updateExperience(exp.id, 'current', e.target.checked)}
 className="rounded text-[var(--rg-accent)]"
                  />
 <label htmlFor={`curr-${exp.id}`} className="text-slate-600 dark:text-slate-400 cursor-pointer">
                    {t.cvEditor.currentlyWorking}
                  </label>
                </div>

                {/* Bullets */}
 <div className="space-y-1.5 pt-1">
 <div className="flex justify-between items-center">
 <span className="font-medium text-slate-600 dark:text-slate-400">{bn ? 'অর্জনের বুলেট:' : 'Accomplishment Bullets:'}</span>
                    <button
                      onClick={() => addExperienceBullet(exp.id)}
 className="text-[var(--rg-accent)] font-semibold hover:underline flex items-center gap-1"
                    >
 <Plus className="w-3 h-3" />
                      <span>{t.cvEditor.addBullet}</span>
                    </button>
                  </div>
                  {exp.bullets.map((bullet, bIdx) => (
 <div key={bIdx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={bullet}
                        onChange={(e) => updateExperienceBullet(exp.id, bIdx, e.target.value)}
                        placeholder={bn ? 'কাজ + ফলাফল (যেমন: API গতি ৩৫% বাড়িয়েছি...)' : 'Action verb + metric (e.g. Accelerated API response by 35%...)'}
 className="flex-1 px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                      />
                      <button
                        onClick={() => removeExperienceBullet(exp.id, bIdx)}
 className="p-1 text-slate-400 hover:text-red-500" aria-label={t.actions.delete} title={t.actions.delete}
                      >
 <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <button
              onClick={addExperience}
 className="w-full py-2 border-2 border-dashed border-[var(--rg-border-strong)] dark:border-[var(--rg-border-strong)] rounded-xl font-semibold text-slate-600 dark:text-slate-400 hover:border-[var(--rg-accent)] hover:text-[var(--rg-accent)] flex items-center justify-center gap-1.5 transition"
            >
 <Plus className="w-4 h-4" />
              <span>{t.actions.addExperience}</span>
            </button>
          </div>
        )}
      </div>

      )}
      {/* Accordion 4: Education */}
      {showSection('education') && (
 <div className="rg-card rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSection('education')}
 className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-slate-900 dark:text-white hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800/50 transition"
        >
 <div className="flex items-center gap-2.5">
 <GraduationCap className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{t.cvHeadings.education} ({data.educations.length})</span>
          </div>
 {isOpen('education') ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {isOpen('education') && (
 <div className="px-5 pb-5 pt-1 space-y-3 border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-xs">
            {/* Bangladeshi Education Presets Bar */}
 <div className="p-3 bg-[var(--rg-accent-soft)]/70 dark:bg-[var(--rg-accent-soft)] rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border)]/60 space-y-2">
 <div className="flex items-center justify-between">
 <div className="flex items-center gap-2">
 <span className="text-base">🇧🇩</span>
                  <div>
 <span className="font-bold text-[#0a1128] dark:text-[#f6e27a] text-xs block">
                      {bn ? 'বাংলাদেশি শিক্ষার নমুনা (SSC, HSC, অনার্স, ডিপ্লোমা, MBBS)' : 'Bangladeshi Education Presets (SSC, HSC, B.Sc., BBA, Diploma, MBBS)'}
                    </span>
 <span className="text-[11px] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)]">
                      {bn ? 'পরীক্ষার নাম বসবে — প্রতিষ্ঠান, বোর্ড ও ফলাফল নিজে লিখুন' : 'Adds the exam name only — fill in institution, board & result yourself'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBdEduPresets(!showBdEduPresets)}
 className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[var(--rg-accent)] hover:bg-[var(--rg-accent-hover)] text-white shadow-2xs transition flex items-center gap-1 cursor-pointer"
                >
 <Sparkles className="w-3 h-3" />
                  <span>{showBdEduPresets ? (bn ? 'লুকান' : 'Hide') : (bn ? 'নমুনা দেখুন' : 'Explore Presets')}</span>
                </button>
              </div>

              {showBdEduPresets && (
 <div className="pt-2 space-y-2.5 border-t border-[var(--rg-border)]/60 dark:border-[var(--rg-border)]/60">
                  {/* Category filters */}
 <div className="flex flex-wrap gap-1.5">
                    {['All', 'Secondary (SSC)', 'Higher Secondary (HSC)', 'Diploma', 'Bachelor / Honours', 'Masters / Postgrad', 'Medical & Health'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedBdEduCategory(cat)}
 className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                          selectedBdEduCategory === cat
                            ? 'bg-[var(--rg-accent)] text-[#0a1128] font-bold shadow-xs'
                            : 'bg-white dark:bg-[var(--rg-surface-2)] text-slate-700 dark:text-slate-300 hover:bg-[var(--rg-accent-soft)]/60 border border-[var(--rg-border)]/80 dark:border-[var(--rg-border)]'
                        }`}
                      >
                        {catLabel(cat)}
                      </button>
                    ))}
                  </div>

                  {/* Grid of presets */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                    {BANGLADESHI_EDUCATION_PRESETS
                      .filter(p => selectedBdEduCategory === 'All' || p.category === selectedBdEduCategory)
                      .map((preset) => (
                        <div
                          key={preset.id}
 className="p-2.5 rounded-lg bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-surface-2)] flex flex-col justify-between hover:border-[#d4af37] transition gap-2"
                        >
                          <div>
 <div className="flex items-start justify-between gap-1">
 <span className="font-bold text-slate-900 dark:text-white text-xs leading-tight">
                                {bn ? preset.labelBn : preset.label}
                              </span>
 <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--rg-accent-soft)] dark:bg-[var(--rg-accent-soft)] text-[var(--rg-accent-hover)] dark:text-[var(--rg-gold-bright)] font-semibold shrink-0">
                                {catLabel(preset.category)}
                              </span>
                            </div>
 <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 font-medium">
                              🏛️ {preset.data.institution}
                            </div>
 <div className="text-[10px] text-slate-400 mt-0.5">
                              🎯 {preset.data.grade} • {preset.data.startDate} - {preset.data.endDate}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => addBangladeshiEduPreset(preset)}
 className="w-full py-1 px-2 rounded-md bg-[var(--rg-accent)] hover:bg-[var(--rg-accent-hover)] text-white font-semibold text-[11px] flex items-center justify-center gap-1 shadow-2xs cursor-pointer transition"
                          >
 <Plus className="w-3 h-3" />
                            <span>{bn ? '+ শিক্ষায় যোগ করুন' : '+ Add to Education'}</span>
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* Datalists for Bangladeshi universities and education boards */}
            <datalist id="bd-institutions-list">
              {BANGLADESHI_UNIVERSITIES.map((uni) => (
                <option key={uni} value={uni} />
              ))}
              {BANGLADESHI_COLLEGES.map((col) => (
                <option key={col} value={col} />
              ))}
            </datalist>

            <datalist id="bd-boards-list">
              {BANGLADESHI_BOARDS.map((board) => (
                <option key={board} value={board} />
              ))}
            </datalist>

 <div className="flex flex-wrap gap-1.5" aria-label={lang === 'bn' ? 'শিক্ষা যোগ করুন' : 'Add education'}>
 <span className="w-full text-[11px] font-bold text-slate-500">{lang === 'bn' ? 'এক ট্যাপে যোগ করুন — তারপর প্রতিষ্ঠান, সাল ও ফলাফল বদলে নিন:' : 'Tap to add — then edit institution, year & result:'}</span>
              {BD_EDUCATION_PRESETS.map((preset) => (
                <button key={preset.id} type="button"
                  onClick={() => onChange({ ...data, educations: [...data.educations, educationFromPreset(preset)] })}
 className="px-3 py-2 min-h-[40px] rounded-md text-xs font-bold bg-green-50 dark:bg-green-950/50 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800 transition">
                  + {lang === 'bn' ? preset.labelBn : preset.labelEn}
                </button>
              ))}
            </div>

            {data.educations.map((edu, idx) => (
 <div key={edu.id} className="p-3 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]/60 space-y-2.5">
 <div className="flex justify-between items-center">
 <span className="font-bold text-slate-800 dark:text-slate-200">
                    #{idx + 1} {edu.degree || (bn ? 'ডিগ্রি' : 'Degree')} {edu.institution ? `@ ${edu.institution}` : ''}
                  </span>
 <button onClick={() => removeEducation(edu.id)} className="p-1 text-slate-400 hover:text-red-500" title={t.actions.delete} aria-label={t.actions.delete}>
 <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">
                      {bn ? 'প্রতিষ্ঠান / বিশ্ববিদ্যালয়' : 'Institution / University'}
                    </label>
                    <input
                      type="text"
                      list="bd-institutions-list"
                      value={edu.institution}
                      onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                      placeholder={bn ? 'যেমন: ঢাকা কলেজ / ঢাকা বিশ্ববিদ্যালয় / জাতীয় বিশ্ববিদ্যালয়' : 'e.g. Dhaka College / University of Dhaka / National University'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                    />
                  </div>
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">
                      {bn ? 'ডিগ্রি / পরীক্ষা' : 'Degree / Examination'}
                    </label>
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                      placeholder={bn ? 'যেমন: SSC / HSC / B.Sc. (অনার্স) / BBA' : 'e.g. SSC / HSC / B.Sc. (Honours) / BBA'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                    />
                  </div>
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">
                      {bn ? 'বিভাগ / বিষয়' : 'Department / Major / Field'}
                    </label>
                    <input
                      type="text"
                      list="bd-boards-list"
                      value={edu.field || ''}
                      onChange={(e) => updateEducation(edu.id, 'field', e.target.value)}
                      placeholder={bn ? 'যেমন: কম্পিউটার সায়েন্স ও ইঞ্জিনিয়ারিং' : 'e.g. Computer Science & Engineering'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                    />
                  </div>
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">
                      {lang === 'bn' ? 'বোর্ড / বিশ্ববিদ্যালয় কর্তৃপক্ষ' : 'Board / University Authority'}
                    </label>
                    <input type="text" list="bd-boards-list" value={edu.board || ''}
                      onChange={(e) => updateEducation(edu.id, 'board', e.target.value)}
                      placeholder={bn ? 'যেমন: ঢাকা শিক্ষা বোর্ড' : 'e.g. Dhaka Education Board'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md" />
                  </div>
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">
                      {lang === 'bn' ? 'বিভাগ / গ্রুপ' : 'Group'}
                    </label>
                    <input type="text" value={edu.group || ''}
                      onChange={(e) => updateEducation(edu.id, 'group', e.target.value)}
                      placeholder={bn ? 'বিজ্ঞান / ব্যবসায় শিক্ষা / মানবিক' : 'Science / Business Studies / Humanities'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md" />
                  </div>
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">
                      {lang === 'bn' ? 'ফলাফল (GPA / CGPA)' : 'Result (GPA / CGPA)'}
                    </label>
                    <input
                      type="text"
                      value={edu.grade}
                      onChange={(e) => updateEducation(edu.id, 'grade', e.target.value)}
                      placeholder={bn ? 'যেমন: GPA 5.00 / 5.00 বা CGPA 3.50 / 4.00' : 'e.g. GPA 5.00 / 5.00 or CGPA 3.50 / 4.00'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                    />
                  </div>
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">
                      {bn ? 'শুরুর সাল' : 'Start Year'}
                    </label>
                    <input
                      type="text"
                      value={edu.startDate}
                      onChange={(e) => updateEducation(edu.id, 'startDate', e.target.value)}
                      placeholder={bn ? 'যেমন: ২০২০' : 'e.g. 2020'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                    />
                  </div>
                  <div>
 <label className="font-medium text-slate-600 dark:text-slate-400 block mb-0.5">
                      {bn ? 'পাসের সাল' : 'Passing / Graduation Year'}
                    </label>
                    <input
                      type="text"
                      value={edu.endDate}
                      onChange={(e) => updateEducation(edu.id, 'endDate', e.target.value)}
                      placeholder={bn ? 'যেমন: ২০২৩ বা বর্তমান' : 'e.g. 2023 or Present'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={addEducation}
 className="w-full py-2 border-2 border-dashed border-[var(--rg-border-strong)] dark:border-[var(--rg-border-strong)] rounded-xl font-semibold text-slate-600 dark:text-slate-400 hover:border-[var(--rg-accent)] hover:text-[var(--rg-accent)] flex items-center justify-center gap-1.5 transition"
            >
 <Plus className="w-4 h-4" />
              <span>{t.actions.addEducation}</span>
            </button>
          </div>
        )}
      </div>

      )}
      {/* Accordion 5: Skills Categories */}
      {showSection('skills') && (
 <div className="rg-card rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSection('skills')}
 className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-slate-900 dark:text-white hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800/50 transition"
        >
 <div className="flex items-center gap-2.5">
 <Code2 className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{t.cvHeadings.skills} ({data.skillCategories.length} {bn ? 'বিভাগ' : 'categories'})</span>
          </div>
 {isOpen('skills') ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {isOpen('skills') && (
 <div className="px-5 pb-5 pt-1 space-y-3 border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-xs">
            {data.skillCategories.map((sc) => (
 <div key={sc.id} className="p-3 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]/60 space-y-2">
 <div className="flex justify-between items-center">
                  <input
                    type="text"
                    value={sc.categoryName}
                    onChange={(e) => updateSkillCategory(sc.id, 'categoryName', e.target.value)}
                    placeholder={bn ? 'বিভাগের নাম (যেমন: ভাষা, কম্পিউটার, অফিস)' : 'Category Name (e.g. Languages, Cloud, Frameworks)'}
 className="font-bold px-2 py-1 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md w-1/2 text-xs"
                  />
 <button onClick={() => removeSkillCategory(sc.id)} className="p-1 text-slate-400 hover:text-red-500" aria-label={t.actions.delete} title={t.actions.delete}>
 <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <SkillsInput
                  skills={sc.skills}
                  placeholder={bn ? 'কমা দিয়ে দক্ষতা লিখুন (যেমন: MS Word, Excel, বাংলা টাইপিং)' : 'Enter skills separated by commas (e.g. TypeScript, React, Docker)'}
                  onCommit={(skills) => updateSkillCategory(sc.id, 'skills', skills)}
                />
              </div>
            ))}

            <button
              onClick={addSkillCategory}
 className="w-full py-2 border-2 border-dashed border-[var(--rg-border-strong)] dark:border-[var(--rg-border-strong)] rounded-xl font-semibold text-slate-600 dark:text-slate-400 hover:border-[var(--rg-accent)] hover:text-[var(--rg-accent)] flex items-center justify-center gap-1.5 transition"
            >
 <Plus className="w-4 h-4" />
              <span>{t.actions.addSkillCategory}</span>
            </button>
          </div>
        )}
      </div>

      )}
      {/* Accordion 6: Key Projects */}
      {showSection('projects') && (
 <div className="rg-card rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSection('projects')}
 className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-slate-900 dark:text-white hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800/50 transition"
        >
 <div className="flex items-center gap-2.5">
 <FolderGit2 className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{t.cvHeadings.projects} ({data.projects.length})</span>
          </div>
 {isOpen('projects') ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {isOpen('projects') && (
 <div className="px-5 pb-5 pt-1 space-y-3 border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-xs">
            {data.projects.map((proj) => (
 <div key={proj.id} className="p-3 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]/60 space-y-2">
 <div className="flex justify-between items-center">
                  <input
                    type="text"
                    value={proj.title}
                    onChange={(e) => updateProject(proj.id, 'title', e.target.value)}
                    placeholder={bn ? 'প্রকল্পের নাম' : 'Project Name'}
 className="font-bold px-2 py-1 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md w-1/2"
                  />
 <button onClick={() => removeProject(proj.id)} className="p-1 text-slate-400 hover:text-red-500" aria-label={t.actions.delete} title={t.actions.delete}>
 <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
 <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={proj.role}
                    onChange={(e) => updateProject(proj.id, 'role', e.target.value)}
                    placeholder={bn ? 'ভূমিকা (যেমন: নির্মাতা, প্রধান ডেভেলপার)' : 'Role (e.g. Creator, Lead Dev)'}
 className="px-2 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                  />
                  <input
                    type="text"
                    value={proj.link}
                    onChange={(e) => updateProject(proj.id, 'link', e.target.value)}
                    placeholder={bn ? 'প্রকল্পের লিংক বা GitHub URL' : 'Project Link or GitHub URL'}
 className="px-2 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                  />
                </div>
                <input
                  type="text"
                  value={proj.tools}
                  onChange={(e) => updateProject(proj.id, 'tools', e.target.value)}
                  placeholder={bn ? 'প্রযুক্তি (যেমন: React, Go, Docker)' : 'Tech Stack (e.g. React, Go, Docker)'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                />
                <textarea
                  rows={2}
                  value={proj.description}
                  onChange={(e) => updateProject(proj.id, 'description', e.target.value)}
                  placeholder={bn ? 'প্রকল্পের প্রভাব ও সমাধান করা সমস্যার সংক্ষিপ্ত বিবরণ...' : 'Brief description of the project impact and problem solved...'}
 className="w-full px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                />
              </div>
            ))}

            <button
              onClick={addProject}
 className="w-full py-2 border-2 border-dashed border-[var(--rg-border-strong)] dark:border-[var(--rg-border-strong)] rounded-xl font-semibold text-slate-600 dark:text-slate-400 hover:border-[var(--rg-accent)] hover:text-[var(--rg-accent)] flex items-center justify-center gap-1.5 transition"
            >
 <Plus className="w-4 h-4" />
              <span>{t.actions.addProject}</span>
            </button>
          </div>
        )}
      </div>

      )}
      {/* Accordion 7: Certifications & Licenses */}
      {showSection('certifications') && (
 <div className="rg-card rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSection('certifications')}
 className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-slate-900 dark:text-white hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800/50 transition"
        >
 <div className="flex items-center gap-2.5">
 <Award className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{t.cvHeadings.certifications} ({data.certifications.length})</span>
          </div>
 {isOpen('certifications') ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {isOpen('certifications') && (
 <div className="px-5 pb-5 pt-1 space-y-3 border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-xs">
            {data.certifications.map((cert) => (
 <div key={cert.id} className="p-3 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]/60 space-y-2">
 <div className="flex justify-between items-center">
                  <input
                    type="text"
                    value={cert.name}
                    onChange={(e) => updateCertification(cert.id, 'name', e.target.value)}
                    placeholder={bn ? 'সার্টিফিকেশনের নাম (যেমন: AWS Solutions Architect)' : 'Certification Name (e.g. AWS Solutions Architect)'}
 className="font-bold px-2 py-1 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md w-2/3"
                  />
 <button onClick={() => removeCertification(cert.id)} className="p-1 text-slate-400 hover:text-red-500" aria-label={t.actions.delete} title={t.actions.delete}>
 <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
 <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={cert.issuer}
                    onChange={(e) => updateCertification(cert.id, 'issuer', e.target.value)}
                    placeholder={bn ? 'প্রদানকারী (যেমন: Amazon Web Services)' : 'Issuer (e.g. Amazon Web Services)'}
 className="px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                  />
                  <input
                    type="text"
                    value={cert.issueDate}
                    onChange={(e) => updateCertification(cert.id, 'issueDate', e.target.value)}
                    placeholder={bn ? 'তারিখ (যেমন: আগস্ট ২০২৩)' : 'Date (e.g. Aug 2023)'}
 className="px-2.5 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                  />
                </div>
              </div>
            ))}

            <button
              onClick={addCertification}
 className="w-full py-2 border-2 border-dashed border-[var(--rg-border-strong)] dark:border-[var(--rg-border-strong)] rounded-xl font-semibold text-slate-600 dark:text-slate-400 hover:border-[var(--rg-accent)] hover:text-[var(--rg-accent)] flex items-center justify-center gap-1.5 transition"
            >
 <Plus className="w-4 h-4" />
              <span>{t.actions.addCertification}</span>
            </button>
          </div>
        )}
      </div>

      )}
      {/* Accordion 8: Languages & Awards */}
      {showSection('languages') && (
 <div className="rg-card rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSection('languages')}
 className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-slate-900 dark:text-white hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800/50 transition"
        >
 <div className="flex items-center gap-2.5">
 <LangIcon className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{t.cvHeadings.languages} & {t.cvHeadings.awards}</span>
          </div>
 {isOpen('languages') ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {isOpen('languages') && (
 <div className="px-5 pb-5 pt-1 space-y-4 border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-xs">
 <div className="space-y-2">
 <span className="font-bold text-slate-700 dark:text-slate-300 block">{bn ? 'ভাষা:' : 'Languages:'}</span>
              {data.languages.map((l) => (
 <div key={l.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={l.language}
                    onChange={(e) => updateLanguage(l.id, 'language', e.target.value)}
                    placeholder={bn ? 'ভাষা (যেমন: বাংলা)' : 'Language (e.g. English)'}
 className="flex-1 px-2.5 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                  />
                  <input
                    type="text"
                    value={l.proficiency}
                    onChange={(e) => updateLanguage(l.id, 'proficiency', e.target.value)}
                    placeholder={bn ? 'দক্ষতা (যেমন: মাতৃভাষা, সাবলীল)' : 'Proficiency (e.g. Native, Fluent)'}
 className="w-40 px-2.5 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                  />
 <button onClick={() => removeLanguage(l.id)} className="p-1 text-slate-400 hover:text-red-500" aria-label={t.actions.delete} title={t.actions.delete}>
 <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                onClick={addLanguage}
 className="text-xs text-[var(--rg-accent)] font-semibold hover:underline flex items-center gap-1"
              >
 <Plus className="w-3 h-3" />
                <span>{t.actions.addLanguage}</span>
              </button>
            </div>

 <div className="pt-2 border-t border-slate-100 dark:border-[var(--rg-surface-2)] space-y-2">
 <span className="font-bold text-slate-700 dark:text-slate-300 block">{bn ? 'সম্মাননা ও পুরস্কার:' : 'Honors & Awards:'}</span>
              {data.awards.map((aw) => (
 <div key={aw.id} className="p-2.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 rounded-lg border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]/60 space-y-1.5">
 <div className="flex justify-between items-center">
                    <input
                      type="text"
                      value={aw.title}
                      onChange={(e) => updateAward(aw.id, 'title', e.target.value)}
                      placeholder={bn ? 'পুরস্কারের নাম (যেমন: হ্যাকাথন চ্যাম্পিয়ন)' : 'Award Title (e.g. Hackathon Champion)'}
 className="font-bold px-2 py-1 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md flex-1 mr-2"
                    />
 <button onClick={() => removeAward(aw.id)} className="p-1 text-slate-400 hover:text-red-500" aria-label={t.actions.delete} title={t.actions.delete}>
 <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
 <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={aw.issuer}
                      onChange={(e) => updateAward(aw.id, 'issuer', e.target.value)}
                      placeholder={bn ? 'প্রদানকারী প্রতিষ্ঠান' : 'Issuing Organization'}
 className="px-2 py-1 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                    />
                    <input
                      type="text"
                      value={aw.year}
                      onChange={(e) => updateAward(aw.id, 'year', e.target.value)}
                      placeholder={bn ? 'বছর (যেমন: ২০২৩)' : 'Year (e.g. 2023)'}
 className="px-2 py-1 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md"
                    />
                  </div>
                </div>
              ))}
              <button
                onClick={addAward}
 className="text-xs text-[var(--rg-accent)] font-semibold hover:underline flex items-center gap-1"
              >
 <Plus className="w-3 h-3" />
                <span>{t.actions.addAward}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      )}

      {/* References (Bangladesh style) */}
      {showSection('references') && (
 <div className="rg-card rounded-lg overflow-hidden">
        <button onClick={() => toggleSection('references')}
 className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-slate-900 dark:text-white hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800/50 transition">
 <div className="flex items-center gap-2.5">
 <User className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{lang === 'bn' ? 'রেফারেন্স (ঐচ্ছিক)' : 'References (optional)'} ({(data.references || []).length})</span>
          </div>
 {isOpen('references') ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>
        {isOpen('references') && (
 <div className="px-5 pb-5 pt-1 space-y-3 border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-xs">
 <p className="text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'বাংলাদেশে সাধারণত ২ জন রেফারেন্স দিতে হয় — শিক্ষক বা আগের অফিসের স্যার/ম্যাডাম। অনুমতি নিয়ে তাদের নাম ও মোবাইল নম্বর দিন।' : 'BD CVs usually list 2 referees — a teacher or previous manager. Ask their permission before adding name and mobile number.'}
            </p>
            {(data.references || []).map((r) => (
 <div key={r.id} className="p-3 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]/60 space-y-2">
 <div className="flex justify-between items-center">
 <span className="font-bold text-slate-800 dark:text-slate-200">{r.name || (lang === 'bn' ? 'রেফারেন্স' : 'Reference')}</span>
                  <button onClick={() => onChange({ ...data, references: (data.references || []).filter((x) => x.id !== r.id) })}
 className="p-1 text-slate-400 hover:text-red-500" aria-label={t.actions.delete} title={t.actions.delete}>
 <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {([
                    ['name', lang === 'bn' ? 'নাম' : 'Name', lang === 'bn' ? 'যেমন: অধ্যাপক ড. মাহবুবুর রহমান' : 'e.g. Prof. Dr. Mahbubur Rahman'],
                    ['designation', lang === 'bn' ? 'পদবী' : 'Designation', lang === 'bn' ? 'যেমন: অধ্যাপক / ম্যানেজার' : 'e.g. Professor / Manager'],
                    ['organization', lang === 'bn' ? 'প্রতিষ্ঠান' : 'Organization', lang === 'bn' ? 'যেমন: ঢাকা বিশ্ববিদ্যালয়' : 'e.g. University of Dhaka'],
                    ['phone', lang === 'bn' ? 'মোবাইল' : 'Mobile', '01711-000000'],
                    ['email', lang === 'bn' ? 'ইমেইল (ঐচ্ছিক)' : 'Email (optional)', 'name@example.com'],
                    ['relation', lang === 'bn' ? 'সম্পর্ক' : 'Relation', lang === 'bn' ? 'যেমন: শিক্ষক / আগের বস' : 'e.g. Teacher / Previous manager'],
                  ] as const).map(([field, label, ph]) => (
                    <div key={field}>
 <label className={bdLabel}>{label}</label>
 <input type="text" value={r[field]} placeholder={ph} className={bdInput}
                        onChange={(e) => onChange({ ...data, references: (data.references || []).map((x) => x.id === r.id ? { ...x, [field]: e.target.value } : x) })} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <button type="button"
              onClick={() => onChange({ ...data, references: [...(data.references || []), { id: `ref-${Date.now()}`, name: '', designation: '', organization: '', phone: '', email: '', relation: '' }] })}
 className="w-full py-2.5 min-h-[44px] border-2 border-dashed border-[var(--rg-border-strong)] dark:border-[var(--rg-border-strong)] rounded-xl font-semibold text-slate-600 dark:text-slate-400 hover:border-[var(--rg-accent)] hover:text-[var(--rg-accent)] flex items-center justify-center gap-1.5 transition">
 <Plus className="w-4 h-4" /><span>{lang === 'bn' ? 'রেফারেন্স যোগ করুন' : 'Add Reference'}</span>
            </button>
          </div>
        )}
      </div>
      )}
      {/* Custom Sections — editable, deletable, blank start */}
      {showSection('custom') && (
 <div className="rg-card rounded-lg overflow-hidden">
        <button onClick={() => toggleSection('custom')}
 className="w-full flex items-center justify-between px-5 py-4 text-left font-bold text-slate-900 dark:text-white hover:bg-[var(--rg-bg-soft)] dark:hover:bg-slate-800/50 transition">
 <div className="flex items-center gap-2.5">
 <Layers className="w-4 h-4 text-[var(--rg-accent)]" />
            <span>{bn ? 'নিজের সেকশন (ঐচ্ছিক)' : 'Custom Sections (optional)'} ({(data.customSections || []).length})</span>
          </div>
 {isOpen('custom') ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>
        {isOpen('custom') && (
 <div className="px-5 pb-5 pt-1 space-y-3 border-t border-slate-100 dark:border-[var(--rg-surface-2)] text-xs">
 <p className="text-slate-500 dark:text-slate-400">
              {bn ? 'যেমন: প্রকাশনা, স্বেচ্ছাসেবী কাজ, শখ। খালি অংশ CV-তে ছাপা হবে না।' : 'e.g. Publications, Volunteer Work, Hobbies. Empty sections never print on the CV.'}
            </p>
            {(data.customSections || []).map((sec) => (
 <div key={sec.id} className="p-3 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)]/40 rounded-xl border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]/60 space-y-2.5">
 <div className="flex justify-between items-center gap-2">
                  <input type="text" value={sec.title}
                    onChange={(e) => updateCustomSection(sec.id, { title: e.target.value })}
                    placeholder={bn ? 'সেকশনের নাম (যেমন: প্রকাশনা)' : 'Section title (e.g. Publications)'}
 className="font-bold px-2 py-1.5 bg-white dark:bg-[var(--rg-surface)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md flex-1" />
                  <button onClick={() => removeCustomSection(sec.id)} className="p-1 text-slate-400 hover:text-red-500 shrink-0" aria-label={t.actions.delete} title={t.actions.delete}>
 <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {sec.items.map((item) => (
 <div key={item.id} className="p-2.5 bg-white dark:bg-[var(--rg-surface)] rounded-lg border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)]/60 space-y-2">
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input type="text" value={item.heading}
                        onChange={(e) => updateCustomItem(sec.id, item.id, { heading: e.target.value })}
                        placeholder={bn ? 'শিরোনাম' : 'Heading'}
 className="px-2 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md" />
                      <input type="text" value={item.subheading}
                        onChange={(e) => updateCustomItem(sec.id, item.id, { subheading: e.target.value })}
                        placeholder={bn ? 'উপ-শিরোনাম / প্রতিষ্ঠান' : 'Subheading / organisation'}
 className="px-2 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md" />
                      <input type="text" value={item.date}
                        onChange={(e) => updateCustomItem(sec.id, item.id, { date: e.target.value })}
                        placeholder={bn ? 'তারিখ / সাল' : 'Date / year'}
 className="px-2 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md" />
                    </div>
                    <textarea rows={2} value={item.bullets.join('\n')}
                      onChange={(e) => updateCustomItem(sec.id, item.id, { bullets: e.target.value.split('\n') })}
                      placeholder={bn ? 'প্রতি লাইনে একটি করে বিবরণ' : 'One detail per line'}
 className="w-full px-2 py-1.5 bg-[var(--rg-bg-soft)] dark:bg-[var(--rg-surface-2)] border border-[var(--rg-border)] dark:border-[var(--rg-border-strong)] rounded-md" />
                    <button onClick={() => removeCustomItem(sec.id, item.id)}
 className="text-[11px] font-semibold text-slate-400 hover:text-red-500 flex items-center gap-1">
 <Trash2 className="w-3 h-3" />{bn ? 'এই আইটেম মুছুন' : 'Delete this item'}
                    </button>
                  </div>
                ))}
                <button onClick={() => addCustomItem(sec.id)}
 className="text-xs text-[var(--rg-accent)] font-semibold hover:underline flex items-center gap-1">
 <Plus className="w-3 h-3" /><span>{bn ? 'আইটেম যোগ করুন' : 'Add item'}</span>
                </button>
              </div>
            ))}
            <button onClick={addCustomSection}
 className="w-full py-2.5 border-2 border-dashed border-[var(--rg-border-strong)] dark:border-[var(--rg-border-strong)] rounded-xl font-semibold text-slate-600 dark:text-slate-400 hover:border-[var(--rg-accent)] hover:text-[var(--rg-accent)] flex items-center justify-center gap-1.5 transition">
 <Plus className="w-4 h-4" /><span>{t.actions.addCustomSection}</span>
            </button>
          </div>
        )}
      </div>
      )}

    </div>
  );
};
