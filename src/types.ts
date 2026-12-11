export type Language = 'en' | 'bn';
export type AppTab = 'dashboard' | 'cv-builder' | 'cover-letter' | 'id-creator' | 'skill-badges' | 'certificate-maker';
export type ThemeMode = 'light' | 'dark';

export type TemplateCategory = 'bangladesh' | 'simple' | 'professional' | 'creative' | 'student' | 'academic';

export type CVLayoutType = 
  | 'single'
  | 'two-column-left'
  | 'two-column-right'
  | 'modern-header'
  | 'harvard-classic'
  | 'compact-ats'
  | 'boxed'
  | 'timeline';

export type CVFontFamily = 'sans' | 'serif' | 'mono' | 'display' | 'bengali';

export interface CVTemplate {
  id: string;
  name: string;
  nameBn?: string;
  category: TemplateCategory;
  layout: CVLayoutType;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: CVFontFamily;
  atsScore: number;
  tags: string[];
  description: string;
  descriptionBn?: string;
  hasPhoto: boolean;
  /** One-line "best for whom" shown on template cards. */
  bestForEn?: string;
  bestForBn?: string;
  recommended?: boolean;
  borderStyle?: 'none' | 'thin' | 'accent-top' | 'frame';
  /** Bangladesh-first template: show personal details + photo by default. */
  bangladesh?: boolean;
  /** CV heading language this template selects (e.g. Bangla CV). */
  outputLanguage?: Language;
  showPersonalDetails?: boolean;
}

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  /** BD: education board / university authority, e.g. Dhaka Education Board */
  board?: string;
  /** BD: group — Science / Business Studies / Humanities */
  group?: string;
  location: string;
  startDate: string;
  endDate: string;
  grade: string;
  bullets: string[];
}

export interface SkillCategoryItem {
  id: string;
  categoryName: string;
  skills: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  link: string;
  tools: string;
  description: string;
  bullets: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialId: string;
  url: string;
  badgeType?: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  description: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: string;
}

export interface CustomSectionItem {
  id: string;
  heading: string;
  subheading: string;
  date: string;
  bullets: string[];
}

export interface CustomSection {
  id: string;
  title: string;
  items: CustomSectionItem[];
}

export interface CVProfile {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  photoUrl: string;
  photoShape: 'circle' | 'rounded' | 'square';
}

/** Bangladesh-style personal details — every field optional.
 * NID is deliberately NOT collected: modern guidance is to give it only
 * on verified employer forms, never on a widely-sent CV. */
export interface CVPersonalDetails {
  fathersName: string;
  mothersName: string;
  dateOfBirth: string;
  nationality: string;
  religion: string;
  maritalStatus: string;
  bloodGroup: string;
  presentAddress: string;
  permanentAddress: string;
  district: string;
  division: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  designation: string;
  organization: string;
  phone: string;
  email: string;
  relation: string;
}

export interface CVData {
  profile: CVProfile;
  summary: string;
  selectedTemplateId: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: CVFontFamily;
  fontSize: 'compact' | 'normal' | 'spacious';
  outputLanguage: Language;
  showPhoto: boolean;
  activeSectionsOrder: string[]; // ['experience', 'education', 'skills', 'projects', 'certifications', 'awards', 'languages', custom...]
  experiences: ExperienceItem[];
  educations: EducationItem[];
  skillCategories: SkillCategoryItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  awards: AwardItem[];
  languages: LanguageItem[];
  customSections: CustomSection[];
  personalDetails?: CVPersonalDetails;
  showPersonalDetails?: boolean;
  references?: ReferenceItem[];
  showDeclaration?: boolean;
  declarationUserSet?: boolean;
}

// Student ID Card Types
export type IDCardLayout = 'vertical' | 'horizontal';
export type IDCardTheme = 'university-blue' | 'tech-emerald' | 'crimson-academy' | 'midnight-gold' | 'medical-cyan' | 'cyber-slate';

export type IDCardDesignType = 
  | 'standard-corporate'
  | 'tech-silicon'
  | 'executive-smartchip'
  | 'medical-emergency'
  | 'cyber-keycard'
  | 'university-classic'
  | 'conference-vip'
  | 'swiss-minimalist'
  | 'sports-athletic'
  | 'police-security'
  | 'horizontal-dualcol'
  | 'horizontal-campus'
  | 'horizontal-transit';

export interface IDCardTemplate {
  id: string;
  name: string;
  nameBn?: string;
  category: 'bangladesh' | 'school' | 'university' | 'employee' | 'event' | 'medical' | 'modern';
  layout: IDCardLayout;
  designType?: IDCardDesignType;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  headerStyle: 'gradient' | 'curved' | 'slanted' | 'minimal' | 'badge-top' | 'split-vertical' | 'frame' | 'cyber' | 'shield';
  bgPattern?: 'dots' | 'grid' | 'waves' | 'hex' | 'circuit' | 'stripes' | 'none';
  borderStyle?: 'rounded-2xl' | 'rounded-xl' | 'pill' | 'chamfer';
  badgeText: string;
  description: string;
  descriptionBn?: string;
  /** Card output language this template selects. */
  outputLanguage?: Language;
  previewGradient: string;
  bestForEn?: string;
  bestForBn?: string;
  recommended?: boolean;
  bangladesh?: boolean;
}

export interface StudentIDData {
  instituteName: string;
  instituteSub: string;
  instituteLogoUrl: string;
  studentName: string;
  idNumber: string;
  department: string;
  program: string;
  batch: string;
  bloodGroup: string;
  dob: string;
  validity: string;
  emergencyContact: string;
  studentPhone: string;
  studentEmail: string;
  address: string;
  studentPhotoUrl: string;
  signatureUrl: string;
  qrPayload: string;
  barcodeNumber: string;
  layout: IDCardLayout;
  theme: IDCardTheme;
  designType?: IDCardDesignType;
  primaryColor: string;
  secondaryColor: string;
  selectedTemplateId?: string;
  headerStyle?: 'gradient' | 'curved' | 'slanted' | 'minimal' | 'badge-top' | 'split-vertical' | 'frame' | 'cyber' | 'shield';
  bgPattern?: 'dots' | 'grid' | 'waves' | 'hex' | 'circuit' | 'stripes' | 'none';
  accentColor?: string;
  // Bangladesh fields (optional; old saved cards load without them)
  instituteNameBn?: string;
  className?: string;
  section?: string;
  shift?: string;
  roll?: string;
  session?: string;
  group?: string;
  guardianName?: string;
  guardianPhone?: string;
  designation?: string;
  joiningDate?: string;
  badgeText?: string;
  borderStyle?: 'rounded-2xl' | 'rounded-xl' | 'pill' | 'chamfer';
  /** Card output language — every printed label follows it. */
  outputLanguage?: Language;
}

// Skill Badge Types
export interface SkillBadge {
  id: string;
  title: string;
  provider: 'Google' | 'Microsoft' | 'AWS' | 'Coursera' | 'Meta' | 'Harvard' | 'IBM' | 'Other';
  iconType: string;
  credentialId: string;
  verificationUrl: string;
  issueDate: string;
  expiryDate?: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Specialist';
  showOnCV: boolean;
}

// Generic Certificate Types
export type CertificateTheme = 'gold-classic' | 'navy-ivy' | 'emerald-modern' | 'burgundy-royal';

export type CertificateLayoutType =
  | 'classic-royal'
  | 'modern-bauhaus'
  | 'corporate-sash'
  | 'art-deco'
  | 'cyber-matrix'
  | 'academic-diploma'
  | 'botanical-ivy'
  | 'sports-championship'
  | 'minimalist-monoline'
  | 'youth-achievement';

export type CertificateBorderStyle = 
  | 'double-gold' 
  | 'ornate-crest' 
  | 'modern-geometric' 
  | 'ribbon-frame' 
  | 'minimalist-line' 
  | 'vintage-guilloche' 
  | 'cyber-bracket' 
  | 'diploma-classic' 
  | 'botanical-ivy' 
  | 'royal-seal';

export type CertificateSealType = 
  | 'gold-sunburst' 
  | 'silver-star' 
  | 'emerald-shield' 
  | 'bronze-medal' 
  | 'ruby-crest' 
  | 'sapphire-ribbon';

export type CertificateFontPairing = 
  | 'serif-regal' 
  | 'playfair-modern' 
  | 'cinzel-academic' 
  | 'sans-tech' 
  | 'classic-formal';

export interface CertificateTemplate {
  id: string;
  name: string;
  nameBn?: string;
  category: 'bangladesh' | 'academic' | 'course' | 'appreciation' | 'participation' | 'employee' | 'sports';
  layoutType?: CertificateLayoutType;
  borderStyle: CertificateBorderStyle;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  sealType: CertificateSealType;
  fontPairing: CertificateFontPairing;
  headerText: string;
  title: string;
  description: string;
  descriptionBn?: string;
  tags: string[];
  bestForEn?: string;
  bestForBn?: string;
  recommended?: boolean;
  bangladesh?: boolean;
  outputLanguage?: Language;
}

export interface CertificateData {
  certificateId: string;
  recipientName: string;
  title: string; // e.g. "Certificate of Completion"
  courseOrEvent: string;
  courseOrWorkshop?: string;
  organizationName: string;
  organization?: string;
  organizationLogoUrl?: string;
  description: string;
  issueDate: string;
  signatory1Name: string;
  signatory1Title: string;
  signatory1SignatureUrl?: string;
  signatory1Signature?: string;
  signatory2Name: string;
  signatory2Title: string;
  signatory2SignatureUrl?: string;
  signatory2Signature?: string;
  sealStyle?: 'gold' | 'silver' | 'bronze' | 'emerald';
  themeColor?: string;
  theme?: CertificateTheme;
  layoutType?: CertificateLayoutType;
  selectedTemplateId?: string;
  borderStyle?: CertificateBorderStyle;
  sealType?: CertificateSealType;
  fontPairing?: CertificateFontPairing;
  primaryColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  // Bangladesh fields (optional; old saved certificates load without them)
  recipientClass?: string;
  roll?: string;
  session?: string;
  position?: string;
  outputLanguage?: Language;
}

export type { RoleSuggestion } from './data/suggestions';
