import type { CVData, CVPersonalDetails, Language } from '../types';

/** Bangladesh-first helpers — pure & testable.
 * Research basis: BD recruiters (govt/bank/NGO/local) commonly expect a
 * personal-details block (father/mother name, DOB, nationality, religion,
 * marital status, blood group, present/permanent address), SSC/HSC with
 * board+group+GPA/5.00, university CGPA/4.00, photo, two named references
 * and a signed declaration. Modern guidance: sensitive items stay optional
 * and NID is never printed on a widely-sent CV. */

export const BD_DIVISIONS: { en: string; bn: string }[] = [
  { en: 'Dhaka', bn: 'ঢাকা' }, { en: 'Chattogram', bn: 'চট্টগ্রাম' },
  { en: 'Khulna', bn: 'খুলনা' }, { en: 'Rajshahi', bn: 'রাজশাহী' },
  { en: 'Barishal', bn: 'বরিশাল' }, { en: 'Sylhet', bn: 'সিলেট' },
  { en: 'Rangpur', bn: 'রংপুর' }, { en: 'Mymensingh', bn: 'ময়মনসিংহ' },
];

/** 64 districts, English + Bangla. */
export const BD_DISTRICTS: { en: string; bn: string }[] = [
  ['Bagerhat','বাগেরহাট'],['Bandarban','বান্দরবান'],['Barguna','বরগুনা'],['Barishal','বরিশাল'],
  ['Bhola','ভোলা'],['Bogura','বগুড়া'],['Brahmanbaria','ব্রাহ্মণবাড়িয়া'],['Chandpur','চাঁদপুর'],
  ['Chapainawabganj','চাঁপাইনবাবগঞ্জ'],['Chattogram','চট্টগ্রাম'],['Chuadanga','চুয়াডাঙ্গা'],['Cox\'s Bazar','কক্সবাজার'],
  ['Cumilla','কুমিল্লা'],['Dhaka','ঢাকা'],['Dinajpur','দিনাজপুর'],['Faridpur','ফরিদপুর'],
  ['Feni','ফেনী'],['Gaibandha','গাইবান্ধা'],['Gazipur','গাজীপুর'],['Gopalganj','গোপালগঞ্জ'],
  ['Habiganj','হবিগঞ্জ'],['Jamalpur','জামালপুর'],['Jashore','যশোর'],['Jhalokati','ঝালকাঠি'],
  ['Jhenaidah','ঝিনাইদহ'],['Joypurhat','জয়পুরহাট'],['Khagrachhari','খাগড়াছড়ি'],['Khulna','খুলনা'],
  ['Kishoreganj','কিশোরগঞ্জ'],['Kurigram','কুড়িগ্রাম'],['Kushtia','কুষ্টিয়া'],['Lakshmipur','লক্ষ্মীপুর'],
  ['Lalmonirhat','লালমনিরহাট'],['Madaripur','মাদারীপুর'],['Magura','মাগুরা'],['Manikganj','মানিকগঞ্জ'],
  ['Meherpur','মেহেরপুর'],['Moulvibazar','মৌলভীবাজার'],['Munshiganj','মুন্সীগঞ্জ'],['Mymensingh','ময়মনসিংহ'],
  ['Naogaon','নওগাঁ'],['Narail','নড়াইল'],['Narayanganj','নারায়ণগঞ্জ'],['Narsingdi','নরসিংদী'],
  ['Natore','নাটোর'],['Netrokona','নেত্রকোণা'],['Nilphamari','নীলফামারী'],['Noakhali','নোয়াখালী'],
  ['Pabna','পাবনা'],['Panchagarh','পঞ্চগড়'],['Patuakhali','পটুয়াখালী'],['Pirojpur','পিরোজপুর'],
  ['Rajbari','রাজবাড়ী'],['Rajshahi','রাজশাহী'],['Rangamati','রাঙ্গামাটি'],['Rangpur','রংপুর'],
  ['Satkhira','সাতক্ষীরা'],['Shariatpur','শরীয়তপুর'],['Sherpur','শেরপুর'],['Sirajganj','সিরাজগঞ্জ'],
  ['Sunamganj','সুনামগঞ্জ'],['Sylhet','সিলেট'],['Tangail','টাঙ্গাইল'],['Thakurgaon','ঠাকুরগাঁও'],
].map(([en, bn]) => ({ en, bn }));

export const EMPTY_PERSONAL_DETAILS: CVPersonalDetails = {
  fathersName: '', mothersName: '', dateOfBirth: '', nationality: 'Bangladeshi',
  religion: '', maritalStatus: '', bloodGroup: '',
  presentAddress: '', permanentAddress: '', district: '', division: '',
};


const filled = (v?: string) => Boolean(v && v.trim());

/** Known personal-detail values in both languages. Stored values stay as
 * the user picked them (usually English from the selects); printing a
 * Bangla CV localizes them, and vice versa. Unknown/free-text values are
 * printed exactly as typed. */
const NATIONALITY_VALUES: [string, string][] = [['Bangladeshi', 'বাংলাদেশি']];
const MARITAL_VALUES: [string, string][] = [
  ['Single', 'অবিবাহিত'], ['Married', 'বিবাহিত'],
  ['Divorced', 'তালাকপ্রাপ্ত'], ['Widowed', 'বিধবা/বিপত্নীক'],
];
const RELIGION_VALUES: [string, string][] = [
  ['Islam', 'ইসলাম'], ['Hinduism', 'হিন্দু'], ['Hindu', 'হিন্দু'],
  ['Christianity', 'খ্রিস্টান'], ['Christian', 'খ্রিস্টান'],
  ['Buddhism', 'বৌদ্ধ'], ['Buddhist', 'বৌদ্ধ'],
];

export function localizeKnownValue(value: string, lang: Language, pairs: [string, string][]): string {
  const v = (value || '').trim();
  if (!v) return value;
  for (const [en, bn] of pairs) {
    if (lang === 'bn' && v.toLowerCase() === en.toLowerCase()) return bn;
    if (lang === 'en' && v === bn) return en;
  }
  return value;
}

export function localizePlace(
  value: string, lang: Language, places: { en: string; bn: string }[],
): string {
  const v = (value || '').trim();
  if (!v) return value;
  const hit = places.find((p) => p.en.toLowerCase() === v.toLowerCase() || p.bn === v);
  return hit ? (lang === 'bn' ? hit.bn : hit.en) : value;
}


export interface PersonalRow { label: string; value: string; }

/** Rows to print — only filled fields, and only when the user shows the section. */
export function personalDetailRows(data: CVData, lang: Language): PersonalRow[] {
  if (!data.showPersonalDetails) return [];
  const pd = data.personalDetails;
  if (!pd) return [];
  const L = lang === 'bn'
    ? { father: 'পিতার নাম', mother: 'মাতার নাম', dob: 'জন্ম তারিখ', nationality: 'জাতীয়তা', religion: 'ধর্ম', marital: 'বৈবাহিক অবস্থা', blood: 'রক্তের গ্রুপ', present: 'বর্তমান ঠিকানা', permanent: 'স্থায়ী ঠিকানা', district: 'জেলা', division: 'বিভাগ' }
    : { father: "Father's Name", mother: "Mother's Name", dob: 'Date of Birth', nationality: 'Nationality', religion: 'Religion', marital: 'Marital Status', blood: 'Blood Group', present: 'Present Address', permanent: 'Permanent Address', district: 'District', division: 'Division' };
  const rows: [string, string][] = [
    [L.father, pd.fathersName], [L.mother, pd.mothersName], [L.dob, pd.dateOfBirth],
    [L.nationality, localizeKnownValue(pd.nationality, lang, NATIONALITY_VALUES)],
    [L.religion, localizeKnownValue(pd.religion, lang, RELIGION_VALUES)],
    [L.marital, localizeKnownValue(pd.maritalStatus, lang, MARITAL_VALUES)],
    [L.blood, pd.bloodGroup], [L.present, pd.presentAddress], [L.permanent, pd.permanentAddress],
    [L.district, localizePlace(pd.district, lang, BD_DISTRICTS)],
    [L.division, localizePlace(pd.division, lang, BD_DIVISIONS)],
  ];
  return rows.filter(([, v]) => filled(v)).map(([label, value]) => ({ label, value: value.trim() }));
}

export function hasPersonalDetails(data: CVData): boolean {
  return personalDetailRows({ ...data, showPersonalDetails: true }, 'en').length > 0;
}

/** Gentle BD mobile check — hint only, never blocks saving/downloading. */
export function bdPhoneHint(phone: string, lang: Language): string | null {
  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) return null;
  const local = digits.startsWith('880') ? `0${digits.slice(3)}` : digits;
  const ok = /^01[3-9]\d{8}$/.test(local);
  if (ok) return null;
  return lang === 'bn'
    ? 'মোবাইল নম্বর এমন হয়: 01712-345678 বা +880 1712-345678'
    : 'BD mobile looks like: 01712-345678 or +880 1712-345678';
}

export interface BdEducationPreset {
  id: string; labelEn: string; labelBn: string;
  degree: string; group: string; boardHint: string; resultHint: string;
}

/** One-tap BD education rows — user edits institution/year/result. */
export const BD_EDUCATION_PRESETS: BdEducationPreset[] = [
  { id: 'ssc', labelEn: 'SSC', labelBn: 'এসএসসি', degree: 'Secondary School Certificate (SSC)', group: 'Science', boardHint: 'Dhaka Education Board', resultHint: 'GPA 5.00 / 5.00' },
  { id: 'dakhil', labelEn: 'Dakhil (Madrasa)', labelBn: 'দাখিল (মাদ্রাসা)', degree: 'Dakhil', group: 'General', boardHint: 'Bangladesh Madrasah Education Board', resultHint: 'GPA 5.00 / 5.00' },
  { id: 'hsc', labelEn: 'HSC', labelBn: 'এইচএসসি', degree: 'Higher Secondary Certificate (HSC)', group: 'Science', boardHint: 'Dhaka Education Board', resultHint: 'GPA 5.00 / 5.00' },
  { id: 'alim', labelEn: 'Alim (Madrasa)', labelBn: 'আলিম (মাদ্রাসা)', degree: 'Alim', group: 'General', boardHint: 'Bangladesh Madrasah Education Board', resultHint: 'GPA 5.00 / 5.00' },
  { id: 'diploma', labelEn: 'Diploma', labelBn: 'ডিপ্লোমা', degree: 'Diploma in Engineering', group: 'Computer Technology', boardHint: 'Bangladesh Technical Education Board (BTEB)', resultHint: 'CGPA 3.50 / 4.00' },
  { id: 'honours', labelEn: 'Honours / Bachelor', labelBn: 'অনার্স / স্নাতক', degree: 'Bachelor (Honours)', group: '', boardHint: 'National University, Bangladesh', resultHint: 'CGPA 3.50 / 4.00' },
  { id: 'masters', labelEn: 'Masters', labelBn: 'মাস্টার্স', degree: 'Master\'s Degree', group: '', boardHint: 'University of Dhaka', resultHint: 'CGPA 3.60 / 4.00' },
  { id: 'mba', labelEn: 'MBA', labelBn: 'এমবিএ', degree: 'MBA', group: 'Marketing', boardHint: '', resultHint: 'CGPA 3.60 / 4.00' },
  { id: 'mbbs', labelEn: 'MBBS', labelBn: 'এমবিবিএস', degree: 'MBBS', group: 'Medicine', boardHint: 'Dhaka University', resultHint: 'Passed' },
];

export const BD_GROUPS = ['Science', 'Business Studies', 'Humanities', 'General', 'Vocational'];
export const BD_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

/**
 * Education row from a one-tap preset: ONLY the exam/degree name is real
 * data. Board, group and result stay EMPTY (the preset's boardHint /
 * resultHint / group are placeholder hints for the inputs) so a fake
 * "Dhaka Education Board / GPA 5.00" can never be sent by accident.
 */
export function educationFromPreset(preset: BdEducationPreset): CVData['educations'][number] {
  return {
    id: `edu-${Date.now()}`, institution: '', degree: preset.degree, field: '',
    group: '', board: '', location: '', startDate: '', endDate: '', grade: '', bullets: [],
  };
}
