import React from 'react';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Linkedin, 
  Github, 
  ExternalLink,
  Award,
  BookOpen,
  Briefcase,
  Code,
  GraduationCap,
  Languages,
  FileCheck
} from 'lucide-react';
import { CVData } from '../../types';
import { TRANSLATIONS } from '../../data/i18n';
import { resolveTemplate } from '../../data/templates';
import { personalDetailRows } from '../../lib/bangladesh';

interface CVRendererProps {
  data: CVData;
}

export const CVRenderer: React.FC<CVRendererProps> = ({ data }) => {
  const currentTemplate = resolveTemplate(data.selectedTemplateId);
  const outLang = data.outputLanguage === 'bn' ? 'bn' : 'en';
  const t = TRANSLATIONS[outLang];

  // Font family mapping
  const getFontFamilyClass = () => {
    const font = outLang === 'bn' ? 'bengali' : (data.fontFamily || currentTemplate.fontFamily || 'sans');
    switch (font) {
      case 'serif': return 'font-serif';
      case 'mono': return 'font-mono-code';
      case 'display': return 'font-outfit tracking-tight';
      case 'bengali': return 'font-bengali';
      default: return 'font-sans';
    }
  };

  const primaryColor = data.primaryColor || currentTemplate.primaryColor || '#0f172a';
  const secondaryColor = data.secondaryColor || currentTemplate.secondaryColor || '#3b82f6';
  const layout = currentTemplate.layout;
  const borderStyle = currentTemplate.borderStyle || 'none';

  // Blank/whitespace-only content never prints (no garbage rows, no
  // placeholder name/title when the user typed only spaces).
  const filled = (v?: string | null) => Boolean(v && v.trim());
  const cleanBullets = (bullets?: string[]) => (bullets || []).map((b) => b.trim()).filter(Boolean);
  const displayName = data.profile.fullName?.trim() || t.cvHeadings.fullNamePlaceholder;
  const displayTitle = data.profile.jobTitle?.trim() || t.cvHeadings.jobTitlePlaceholder;
  const summaryText = data.summary?.trim() || '';
  // EVERY filled contact field, in every header layout.
  const contactItems: { key: string; icon: React.ReactNode; text: string }[] = [
    filled(data.profile.email) && { key: 'email', icon: <Mail className="w-3.5 h-3.5 shrink-0" />, text: data.profile.email.trim() },
    filled(data.profile.phone) && { key: 'phone', icon: <Phone className="w-3.5 h-3.5 shrink-0" />, text: data.profile.phone.trim() },
    filled(data.profile.location) && { key: 'location', icon: <MapPin className="w-3.5 h-3.5 shrink-0" />, text: data.profile.location.trim() },
    filled(data.profile.website) && { key: 'website', icon: <Globe className="w-3.5 h-3.5 shrink-0" />, text: data.profile.website.trim().replace(/^https?:\/\//, '') },
    filled(data.profile.linkedin) && { key: 'linkedin', icon: <Linkedin className="w-3.5 h-3.5 shrink-0" />, text: data.profile.linkedin.trim().replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '') },
    filled(data.profile.github) && { key: 'github', icon: <Github className="w-3.5 h-3.5 shrink-0" />, text: data.profile.github.trim().replace(/^https?:\/\/(www\.)?github\.com\//, '') },
  ].filter(Boolean) as { key: string; icon: React.ReactNode; text: string }[];
  // Page padding by font-size setting — the modern-header bleed margin is
  // derived from this so the band always reaches the page edge.
  const pagePaddingPx = data.fontSize === 'compact' ? 24 : data.fontSize === 'spacious' ? 40 : 32;

  // Photo shape styling
  const getPhotoShapeClass = () => {
    switch (data.profile.photoShape) {
      case 'circle': return 'rounded-full';
      case 'rounded': return 'rounded-2xl';
      case 'square': return 'rounded-none';
      default: return 'rounded-full';
    }
  };

  // Section Heading Component
  const SectionHeader: React.FC<{ title: string; icon?: React.ReactNode }> = ({ title, icon }) => {
    if (layout === 'harvard-classic') {
      return (
        <div className="mb-2 mt-4 pb-0.5 border-b-1.5 border-slate-900 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-serif">
            {title}
          </h3>
        </div>
      );
    }

    if (layout === 'compact-ats') {
      return (
        <div 
          className="mb-2 mt-3 pl-2.5 py-0.5 border-l-4 bg-slate-50 flex items-center justify-between"
          style={{ borderLeftColor: primaryColor }}
        >
          <h3 
            className="text-xs font-bold uppercase tracking-wider text-slate-800"
          >
            {title}
          </h3>
        </div>
      );
    }

    if (layout === 'boxed') {
      return (
        <div className="mb-2.5 flex items-center gap-2 pb-1.5 border-b border-slate-100">
          <div 
            className="w-2 h-2 rounded-full" 
            style={{ backgroundColor: primaryColor }} 
          />
          <h3 
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            {title}
          </h3>
        </div>
      );
    }

    if (layout === 'modern-header') {
      return (
        <div className="mb-2.5 mt-4 flex items-center gap-2 pb-1 border-b-2" style={{ borderBottomColor: `${primaryColor}30` }}>
          {icon && <span style={{ color: primaryColor }}>{icon}</span>}
          <h3 
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            {title}
          </h3>
        </div>
      );
    }

    return (
      <div className="mb-2.5 mt-4 flex items-center gap-2 pb-1 border-b border-slate-200">
        {icon && <span style={{ color: primaryColor }}>{icon}</span>}
        <h3 
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: primaryColor }}
        >
          {title}
        </h3>
      </div>
    );
  };

  // Header Rendering for Standard / Single / Boxed / Timeline
  const renderStandardHeader = () => {
    return (
      <div className="page-break-avoid mb-5 pb-4 border-b border-slate-200">
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1">
            <h1 
              className="text-2xl font-bold tracking-tight leading-tight"
              style={{ color: primaryColor }}
            >
              {displayName}
            </h1>
            <p
              className="text-sm font-semibold mt-0.5"
              style={{ color: secondaryColor }}
            >
              {displayTitle}
            </p>

            {/* Contact details row — all filled fields */}
            {contactItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-slate-600">
              {contactItems.map((c) => (
                <div key={c.key} className="flex items-center gap-1.5 min-w-0">
                  <span className="text-slate-400">{c.icon}</span>
                  <span className="break-all">{c.text}</span>
                </div>
              ))}
            </div>
            )}
          </div>

          {/* Profile Picture */}
          {data.showPhoto && data.profile.photoUrl && (
            <div className="shrink-0">
              <img
                src={data.profile.photoUrl}
                alt={data.profile.fullName}
                className={`w-24 h-24 object-cover border-2 shadow-xs ${getPhotoShapeClass()}`}
                style={{ borderColor: primaryColor }}
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  // Header Rendering for Harvard Classic
  const renderHarvardHeader = () => {
    return (
      <div className="page-break-avoid mb-4 pb-3 border-b-2 border-slate-900 text-center font-serif">
        <h1 className="text-2xl font-bold tracking-wider uppercase text-slate-950 break-words">
          {displayName}
        </h1>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-700 mt-1 break-words">
          {displayTitle}
        </p>
        {contactItems.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 mt-2 text-xs text-slate-800">
          {contactItems.map((c, i) => (
            <span key={c.key} className="break-all">{i > 0 ? '• ' : ''}{c.text}</span>
          ))}
        </div>
        )}
      </div>
    );
  };

  // Header Rendering for Modern Header
  const renderModernHeader = () => {
    return (
      <div
        className="page-break-avoid mb-6 p-7 text-white shadow-sm"
        style={{
          background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
          // Bleed to the page edge: negative margin derived from the
          // actual page padding for the current font-size setting.
          margin: `-${pagePaddingPx}px -${pagePaddingPx}px 24px`,
        }}
      >
        <div className="flex items-center justify-between gap-6">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-xs break-words">
              {displayName}
            </h1>
            <p className="text-sm font-medium text-white/90 mt-1 tracking-wide break-words">
              {displayTitle}
            </p>

            {contactItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-white/90">
              {contactItems.map((c) => (
                <div key={c.key} className="flex items-center gap-1.5 bg-black/10 px-2 py-0.5 rounded min-w-0">
                  {c.icon}
                  <span className="break-all">{c.text}</span>
                </div>
              ))}
            </div>
            )}
          </div>

          {data.showPhoto && data.profile.photoUrl && (
            <div className="shrink-0">
              <img
                src={data.profile.photoUrl}
                alt={displayName}
                className={`w-24 h-24 object-cover border-3 border-white/80 shadow-md ${getPhotoShapeClass()}`}
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  // Header Rendering for Compact ATS
  const renderCompactATSHeader = () => {
    return (
      <div className="page-break-avoid mb-3 pb-2 border-b border-slate-300">
        <div className="flex items-baseline justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl font-black uppercase tracking-tight text-slate-900 break-words">
              {displayName}
            </h1>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mt-0.5 break-words">
              {displayTitle}
            </p>
          </div>
          {contactItems.length > 0 && (
          <div className="text-right text-[11px] text-slate-600 shrink-0 max-w-[55%]">
            {contactItems.map((c) => (
              <div key={c.key} className="break-all">{c.text}</div>
            ))}
          </div>
          )}
        </div>
      </div>
    );
  };

  // Experience Section
  const renderExperience = (isTimeline = false) => {
    const experiences = (data.experiences || []).filter((e) =>
      filled(e.title) || filled(e.company) || cleanBullets(e.bullets).length > 0);
    if (!experiences.length) return null;

    const formatExperienceDate = (exp: (typeof experiences)[0]) => {
      const start = exp.startDate?.trim() || '';
      if (exp.current) {
        const cleanStart = start.replace(/[-–—]?\s*(present|বর্তমান)/gi, '').trim();
        return cleanStart ? `${cleanStart} – ${t.cvHeadings.present}` : (filled(exp.title) || filled(exp.company) ? t.cvHeadings.present : '');
      }
      if (!filled(exp.endDate)) return start;
      const end = /^(present|current|বর্তমান)$/i.test(exp.endDate.trim()) ? t.cvHeadings.present : exp.endDate.trim();
      return start ? `${start} – ${end}` : end;
    };

    const entry = (exp: (typeof experiences)[0]) => {
      const bullets = cleanBullets(exp.bullets);
      const date = formatExperienceDate(exp);
      return (
        <>
          <div className="flex items-start justify-between gap-3 text-xs">
            <div className="min-w-0">
              {filled(exp.title) && <h4 className="font-bold text-slate-900 text-xs sm:text-sm break-words">{exp.title.trim()}</h4>}
              {filled(exp.company) && <span className="font-semibold break-words" style={{ color: secondaryColor }}>{exp.company.trim()}</span>}
              {filled(exp.location) && <span className="text-slate-500 break-words"> • {exp.location.trim()}</span>}
            </div>
            {date && (
              <div className="text-right text-[11px] font-semibold text-slate-500 shrink-0 bg-slate-100 px-2 py-0.5 rounded">
                {date}
              </div>
            )}
          </div>
          {bullets.length > 0 && (
            <ul className="mt-1.5 space-y-1 text-xs text-slate-700 list-disc list-outside pl-4 leading-relaxed">
              {bullets.map((bullet, bIdx) => <li key={bIdx} className="break-words">{bullet}</li>)}
            </ul>
          )}
        </>
      );
    };

    return (
      <div className="page-break-avoid mb-4">
        <SectionHeader title={t.cvHeadings.experience} icon={<Briefcase className="w-3.5 h-3.5" />} />
        {isTimeline ? (
          <div className="relative pl-5 ml-2 border-l-2 space-y-4" style={{ borderColor: `${primaryColor}40` }}>
            {experiences.map((exp) => (
              <div key={exp.id} className="relative page-break-avoid">
                <div className="absolute -left-[27px] top-1 w-3 h-3 rounded-full border-2 border-white ring-2"
                  style={{ backgroundColor: primaryColor, color: primaryColor }} />
                {entry(exp)}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3.5">
            {experiences.map((exp) => (
              <div key={exp.id} className="page-break-avoid">{entry(exp)}</div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Education Section
  const renderEducation = (isTimeline = false) => {
    const educations = (data.educations || []).filter((e) =>
      filled(e.institution) || filled(e.degree) || filled(e.field) || filled(e.group)
      || filled(e.board) || filled(e.grade) || cleanBullets(e.bullets).length > 0);
    if (!educations.length) return null;
    const entry = (edu: (typeof educations)[0]) => {
      const bullets = cleanBullets(edu.bullets);
      const dates = [edu.startDate?.trim(), edu.endDate?.trim()].filter(Boolean).join(' – ');
      const heading = [edu.degree?.trim(), (edu.group?.trim() || edu.field?.trim())].filter(Boolean).join(' — ');
      const sub = [edu.institution?.trim(), (edu.board?.trim() || edu.location?.trim())].filter(Boolean).join(' • ');
      return (
        <>
          <div className="flex items-start justify-between gap-3 text-xs">
            <div className="min-w-0">
              {heading && <h4 className="font-bold text-slate-900 break-words">{heading}</h4>}
              {sub && <p className="font-medium text-slate-700 break-words">{sub}</p>}
              {filled(edu.grade) && <p className="text-[11px] font-semibold text-slate-600 mt-0.5 break-words">{edu.grade.trim()}</p>}
            </div>
            {dates && (
              <div className="text-right text-[11px] font-semibold text-slate-500 shrink-0 bg-slate-100 px-2 py-0.5 rounded">{dates}</div>
            )}
          </div>
          {bullets.length > 0 && (
            <ul className="mt-1 space-y-0.5 text-xs text-slate-700 list-disc list-outside pl-4 leading-relaxed">
              {bullets.map((bullet, bIdx) => <li key={bIdx} className="break-words">{bullet}</li>)}
            </ul>
          )}
        </>
      );
    };
    return (
      <div className="page-break-avoid mb-4">
        <SectionHeader title={t.cvHeadings.education} icon={<BookOpen className="w-3.5 h-3.5" />} />
        {isTimeline ? (
          <div className="relative pl-5 ml-2 border-l-2 space-y-4" style={{ borderColor: `${primaryColor}40` }}>
            {educations.map((edu) => (
              <div key={edu.id} className="relative page-break-avoid">
                <div className="absolute -left-[27px] top-1 w-3 h-3 rounded-full border-2 border-white ring-2"
                  style={{ backgroundColor: secondaryColor }} />
                {entry(edu)}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {educations.map((edu) => (
              <div key={edu.id} className="page-break-avoid">{entry(edu)}</div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Skills Section
  const renderSkills = (asPills = false) => {
    const categories = (data.skillCategories || [])
      .map((sc) => ({ ...sc, skills: cleanBullets(sc.skills) }))
      .filter((sc) => sc.skills.length > 0);
    if (!categories.length) return null;
    return (
      <div className="page-break-avoid mb-4">
        <SectionHeader title={t.cvHeadings.skills} icon={<Code className="w-3.5 h-3.5" />} />
        <div className="space-y-2">
          {categories.map((sc) => (
            <div key={sc.id} className="text-xs">
              {filled(sc.categoryName) && (
                <span className="font-bold text-slate-900 mr-2 break-words">{sc.categoryName.trim()}:</span>
              )}
              {asPills ? (
                <div className="inline-flex flex-wrap gap-1 mt-1">
                  {sc.skills.map((skill, sIdx) => (
                    <span key={sIdx} className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded text-[11px] font-medium border border-slate-200 break-words">
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-slate-700 break-words">{sc.skills.join(', ')}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Projects Section
  const renderProjects = () => {
    const projects = (data.projects || []).filter((pr) =>
      filled(pr.title) || filled(pr.description) || filled(pr.tools) || cleanBullets(pr.bullets).length > 0);
    if (!projects.length) return null;
    return (
      <div className="page-break-avoid mb-4">
        <SectionHeader title={t.cvHeadings.projects} />
        <div className="space-y-3">
          {projects.map((proj) => (
            <div key={proj.id} className="page-break-avoid">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-slate-900">{proj.title}</h4>
                  {proj.role && <span className="text-slate-500 italic">({proj.role})</span>}
                </div>
                {proj.link && (
                  <span className="text-[11px] text-indigo-600 flex items-center gap-0.5">
                    {proj.link.replace(/^https?:\/\//, '')}
                    <ExternalLink className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>
              {proj.tools && (
                <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                  <span className="font-semibold text-slate-600">{t.cvHeadings.techTools}:</span> {proj.tools}
                </p>
              )}
              {proj.description && (
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                  {proj.description}
                </p>
              )}
              {cleanBullets(proj.bullets).length > 0 && (
                <ul className="mt-1 space-y-0.5 text-xs text-slate-700 list-disc list-outside pl-4 leading-relaxed">
                  {cleanBullets(proj.bullets).map((b, bIdx) => (
                    <li key={bIdx} className="break-words">{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Certifications Section
  const renderCertifications = () => {
    const certifications = (data.certifications || []).filter((c) => filled(c.name) || filled(c.issuer));
    if (!certifications.length) return null;
    return (
      <div className="page-break-avoid mb-4">
        <SectionHeader title={t.cvHeadings.certifications} icon={<Award className="w-3.5 h-3.5" />} />
        <div className="space-y-2">
          {certifications.map((cert) => (
            <div key={cert.id} className="flex items-start justify-between text-xs">
              <div>
                <h4 className="font-bold text-slate-900">{cert.name}</h4>
                <p className="text-slate-600">
                  {cert.issuer} {cert.credentialId && <span className="text-slate-400">• {outLang === 'bn' ? 'আইডি' : 'ID'}: {cert.credentialId}</span>}
                </p>
              </div>
              {cert.issueDate && (
                <span className="text-[11px] text-slate-500 shrink-0 font-medium">
                  {cert.issueDate}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Awards Section
  const renderAwards = () => {
    const awards = (data.awards || []).filter((a) => filled(a.title) || filled(a.issuer) || filled(a.description));
    if (!awards.length) return null;
    return (
      <div className="page-break-avoid mb-4">
        <SectionHeader title={t.cvHeadings.awards} />
        <div className="space-y-2">
          {awards.map((award) => (
            <div key={award.id} className="text-xs">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900">{award.title}</h4>
                {filled(award.year) && <span className="text-[11px] text-slate-500 font-medium">{award.year.trim()}</span>}
              </div>
              {filled(award.issuer) && <p className="text-slate-600 break-words">{award.issuer.trim()}</p>}
              {award.description && <p className="text-slate-500 mt-0.5">{award.description}</p>}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Languages Section
  const renderLanguages = () => {
    const languages = (data.languages || []).filter((l) => filled(l.language));
    if (!languages.length) return null;
    return (
      <div className="page-break-avoid mb-4">
        <SectionHeader title={t.cvHeadings.languages} icon={<Languages className="w-3.5 h-3.5" />} />
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {languages.map((l) => (
            <div key={l.id}>
              <span className="font-semibold text-slate-900 break-words">{l.language.trim()}{filled(l.proficiency) ? ': ' : ''}</span>
              {filled(l.proficiency) && <span className="text-slate-600 break-words">{l.proficiency.trim()}</span>}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Bangladesh personal details (optional, filled fields only)
  const renderPersonal = () => {
    const rows = personalDetailRows(data, outLang);
    if (!rows.length) return null;
    return (
      <div className="page-break-avoid mb-4">
        <SectionHeader title={t.cvHeadings.personalDetails} icon={<FileCheck className="w-3.5 h-3.5" />} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs">
          {rows.map((r) => (
            <div key={r.label} className="flex gap-2">
              <span className="font-bold text-slate-900 shrink-0">{r.label}:</span>
              <span className="text-slate-700">{r.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderReferences = () => {
    const refs = (data.references || []).filter((r) => r.name?.trim());
    if (!refs.length) return null;
    return (
      <div className="page-break-avoid mb-4">
        <SectionHeader title={t.cvHeadings.references} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {refs.map((r) => (
            <div key={r.id}>
              <p className="font-bold text-slate-900">{r.name}</p>
              {(r.designation || r.organization) && (
                <p className="text-slate-700">{[r.designation, r.organization].filter(Boolean).join(', ')}</p>
              )}
              {r.phone && <p className="text-slate-600">{t.cvHeadings.mobile}: {r.phone}</p>}
              {r.email && <p className="text-slate-600">{t.cvHeadings.email}: {r.email}</p>}
              {r.relation && <p className="text-slate-500">{t.cvHeadings.relation}: {r.relation}</p>}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDeclaration = () => {
    if (!data.showDeclaration) return null;
    return (
      <div className="page-break-avoid mt-5 pt-3 border-t border-slate-200 text-xs text-slate-700">
        <SectionHeader title={t.cvHeadings.declaration} />
        <p className="leading-relaxed">
          {t.cvHeadings.declarationText}
        </p>
        <div className="mt-8 flex items-end justify-between">
          <span className="text-slate-500">{t.cvHeadings.dateLabel}: ……………………</span>
          <span className="text-center">
            <span className="block border-t border-slate-400 pt-1 px-6 font-semibold text-slate-900">
              {data.profile.fullName?.trim() || t.cvHeadings.signature}
            </span>
            <span className="text-[10px] text-slate-500">{t.cvHeadings.signature}</span>
          </span>
        </div>
      </div>
    );
  };

  // Custom Sections — only filled sections/items/bullets print
  const renderCustomSections = (boxed = false) => {
    const sections = (data.customSections || [])
      .map((sec) => ({
        ...sec,
        items: (sec.items || []).filter((i) =>
          filled(i.heading) || filled(i.subheading) || filled(i.date) || cleanBullets(i.bullets).length > 0),
      }))
      .filter((sec) => filled(sec.title) || sec.items.length > 0);
    if (!sections.length) return null;
    return (
      <>
        {sections.map((sec) => {
          const body = (
            <div className="page-break-avoid mb-4">
              <SectionHeader title={sec.title?.trim() || t.cvHeadings.custom} />
              <div className="space-y-2">
                {sec.items.map((item) => (
                  <div key={item.id} className="text-xs">
                    {(filled(item.heading) || filled(item.date)) && (
                      <div className="flex justify-between gap-3 font-bold text-slate-900">
                        <span className="break-words">{item.heading?.trim()}</span>
                        {filled(item.date) && <span className="text-slate-500 font-normal shrink-0">{item.date.trim()}</span>}
                      </div>
                    )}
                    {filled(item.subheading) && <p className="text-slate-600 font-medium break-words">{item.subheading.trim()}</p>}
                    {cleanBullets(item.bullets).length > 0 && (
                      <ul className="mt-1 space-y-0.5 list-disc list-outside pl-4 text-slate-700">
                        {cleanBullets(item.bullets).map((b, i) => (
                          <li key={i} className="break-words">{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
          return boxed ? (
            <div key={sec.id} className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 shadow-2xs">{body}</div>
          ) : (
            <React.Fragment key={sec.id}>{body}</React.Fragment>
          );
        })}
      </>
    );
  };

  // v4: honour the user's section order (previously stored but ignored)
  const sectionRenderers: Record<string, (timeline?: boolean, pills?: boolean) => React.ReactNode> = {
    experience: (tl) => renderExperience(!!tl),
    education: (tl) => renderEducation(!!tl),
    skills: (_tl, pills) => renderSkills(!!pills),
    projects: () => renderProjects(),
    certifications: () => renderCertifications(),
    awards: () => renderAwards(),
    languages: () => renderLanguages(),
    personal: () => renderPersonal(),
    references: () => renderReferences(),
  };
  const ALL_SECTIONS = ['experience', 'education', 'skills', 'projects', 'certifications', 'awards', 'languages', 'personal', 'references'];
  const orderedSections = (preferred?: string[]) => {
    const base = preferred || ALL_SECTIONS;
    const userOrder = (data.activeSectionsOrder || []).filter((k) => base.includes(k));
    return [...userOrder, ...base.filter((k) => !userOrder.includes(k))];
  };
  const renderOrdered = (opts?: { timeline?: boolean; pills?: boolean; only?: string[] }) =>
    orderedSections(opts?.only).map((k) => <React.Fragment key={k}>{sectionRenderers[k](opts?.timeline, opts?.pills)}</React.Fragment>);

  // Dispatch layout view
  const renderBodyContent = () => {
    // 1. Two Column Left Layout
    if (layout === 'two-column-left') {
      return (
        <div className="flex gap-6">
          {/* Left Column (35%) */}
          <div className="w-[34%] shrink-0 space-y-4 pr-5 border-r border-slate-200">
            {renderOrdered({ pills: true, only: ['skills', 'certifications', 'languages', 'awards'] })}
          </div>
          {/* Right Column (65%) */}
          <div className="flex-1 space-y-4">
            {summaryText && (
              <div className="mb-4">
                <SectionHeader title={t.cvHeadings.summary} />
                <p className="text-xs text-slate-700 leading-relaxed break-words">{summaryText}</p>
              </div>
            )}
            {renderOrdered({ only: ['experience', 'education', 'projects', 'personal', 'references'] })}
            {renderCustomSections()}
          </div>
        </div>
      );
    }

    // 2. Two Column Right Layout
    if (layout === 'two-column-right') {
      return (
        <div className="flex gap-6">
          {/* Left Column (65%) */}
          <div className="flex-1 space-y-4">
            {summaryText && (
              <div className="mb-4">
                <SectionHeader title={t.cvHeadings.summary} />
                <p className="text-xs text-slate-700 leading-relaxed break-words">{summaryText}</p>
              </div>
            )}
            {renderOrdered({ only: ['experience', 'education', 'projects', 'personal', 'references'] })}
            {renderCustomSections()}
          </div>
          {/* Right Column (35%) */}
          <div className="w-[34%] shrink-0 space-y-4 pl-5 border-l border-slate-200">
            {renderOrdered({ pills: true, only: ['skills', 'certifications', 'languages', 'awards'] })}
          </div>
        </div>
      );
    }

    // 3. Timeline Layout
    if (layout === 'timeline') {
      return (
        <div className="space-y-4">
          {summaryText && (
            <div className="mb-4">
              <SectionHeader title={t.cvHeadings.summary} />
              <p className="text-xs text-slate-700 leading-relaxed break-words">{summaryText}</p>
            </div>
          )}
          {renderOrdered({ timeline: true, pills: true })}
          {renderCustomSections()}
        </div>
      );
    }

    // 4. Boxed / Card Layout — honours the user's section order
    if (layout === 'boxed') {
      const box = (node: React.ReactNode, key: string) => (node ? (
        <div key={key} className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 shadow-2xs">{node}</div>
      ) : null);
      return (
        <div className="space-y-3.5">
          {summaryText && box(
            <div>
              <SectionHeader title={t.cvHeadings.summary} />
              <p className="text-xs text-slate-700 leading-relaxed break-words">{summaryText}</p>
            </div>, 'summary')}
          {orderedSections().map((k) => box(
            sectionRenderers[k](false, k === 'skills'), k))}
          {renderCustomSections(true)}
        </div>
      );
    }

    // 5. Harvard Classic Layout (Strict Ivy League standard)
    if (layout === 'harvard-classic') {
      return (
        <div className="space-y-3 font-serif">
          {summaryText && (
            <div className="mb-3">
              <SectionHeader title={t.cvHeadings.summary} />
              <p className="text-xs text-slate-800 leading-relaxed font-serif break-words">{summaryText}</p>
            </div>
          )}
          {renderOrdered()}
          {renderCustomSections()}
        </div>
      );
    }

    // 6. Compact ATS Layout
    if (layout === 'compact-ats') {
      return (
        <div className="space-y-2.5 text-[11px] leading-snug">
          {summaryText && (
            <div>
              <SectionHeader title={t.cvHeadings.summary} />
              <p className="text-slate-700 leading-relaxed break-words">{summaryText}</p>
            </div>
          )}
          {renderOrdered({ pills: true })}
          {renderCustomSections()}
        </div>
      );
    }

    // 7. Single Column Standard / Modern Header
    return (
      <div className="space-y-4">
        {summaryText && (
          <div className="mb-4">
            <SectionHeader title={t.cvHeadings.summary} />
            <p className="text-xs text-slate-700 leading-relaxed break-words">{summaryText}</p>
          </div>
        )}
        {renderOrdered()}
        {renderCustomSections()}
      </div>
    );
  };

  // Container border style mapping
  const getContainerBorderClass = () => {
    switch (borderStyle) {
      case 'frame':
        return 'border-4 border-double';
      case 'accent-top':
        return 'border-t-[6px]';
      case 'thin':
        return 'border border-slate-300';
      default:
        return '';
    }
  };

  return (
    <div 
      className={`print-document a4-print-container bg-white text-slate-900 break-words [overflow-wrap:anywhere] ${data.fontSize === 'compact' ? 'p-6 cv-size-compact' : data.fontSize === 'spacious' ? 'p-10 cv-size-spacious' : 'p-8 cv-size-normal'} ${getFontFamilyClass()} ${getContainerBorderClass()}`}
      style={{
        width: '210mm',
        minHeight: '297mm',
        boxSizing: 'border-box',
        borderColor: primaryColor,
      }}
    >
      {layout === 'harvard-classic' && renderHarvardHeader()}
      {layout === 'modern-header' && renderModernHeader()}
      {layout === 'compact-ats' && renderCompactATSHeader()}
      {layout !== 'harvard-classic' && layout !== 'modern-header' && layout !== 'compact-ats' && renderStandardHeader()}

      {renderBodyContent()}
      {renderDeclaration()}
    </div>
  );
};
