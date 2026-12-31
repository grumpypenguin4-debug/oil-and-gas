import departmentsJson from '../../content/ar/departments.json';
import aboutJson from '../../content/ar/about.json';
import admissionJson from '../../content/ar/admission.json';
import contactJson from '../../content/ar/contact.json';
import privacyJson from '../../content/ar/privacy.json';
import qualityJson from '../../content/ar/quality.json';

export interface Department {
  id: string;
  name: string;
  color: string;
  text: string;
  /** "soon" = القسم غير مفعّل بعد ويظهر بوسم «قريباً» */
  status?: string;
  about: readonly string[];
  vision: string;
  mission: string;
  /** قد يكون فارغاً إن لم تذكره وثائق المعهد لهذا القسم */
  goals: string;
  study: string;
  /** اسم رئيس القسم، ومجالات العمل بعد التخرج. الفارغ لا يظهر. */
  head?: string;
  careers?: readonly string[];
}

export const DEPARTMENTS: readonly Department[] = departmentsJson;

export interface Contact {
  address: string;
  phones: readonly { label: string; tel: string }[];
  email: string;
  /** الثلاثة التالية لا تظهر ما دامت فارغة (انظر docs/03-guides/SITE-SETTINGS.md) */
  hours: readonly string[];
  mapUrl: string;
  social: readonly { label: string; url: string }[];
}

export const CONTACT: Contact = contactJson;

export interface Admission {
  conditions: readonly string[];
  documents: readonly string[];
  study: readonly string[];
  transfer: readonly string[];
  /** أسئلة شائعة، إجاباتها من نصوص الصفحة نفسها */
  faq: readonly { question: string; answer: string }[];
  /** مواعيد التسجيل. القسم لا يظهر ما دامت فارغة. */
  dates: readonly { label: string; value: string }[];
}

export const ADMISSION: Admission = admissionJson;

export interface About {
  summary: readonly string[];
  facts: readonly { label: string; value: string }[];
  vision: string;
  mission: string;
  values: string;
  facilitiesIntro: string;
  facilities: readonly string[];
  /** الثلاثة التالية لا تظهر ما دامت فارغة */
  goals: readonly string[];
  dean: { name: string; paragraphs: readonly string[] };
  structure: readonly { role: string; name: string }[];
}

export const ABOUT: About = aboutJson;

export interface Privacy {
  /** تاريخ آخر تعديل للنص (YYYY-MM-DD) */
  updated: string;
  sections: readonly { title: string; paragraphs: readonly string[]; onlyWithForm?: boolean }[];
}

export const PRIVACY: Privacy = privacyJson;

export interface Quality {
  lead: string;
  /** ما دامت فارغة لا مسار للصفحة ولا رابط إليها */
  sections: readonly { title: string; paragraphs: readonly string[] }[];
}

export const QUALITY: Quality = qualityJson;
