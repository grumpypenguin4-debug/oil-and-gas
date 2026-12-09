import departmentsJson from '../../content/ar/departments.json';
import admissionDocsJson from '../../content/ar/admission-docs.json';
import contactJson from '../../content/ar/contact.json';
import newsJson from '../../content/ar/news.json';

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
}

export interface NewsItem {
  id: string;
  title: string;
}

export const DEPARTMENTS: readonly Department[] = departmentsJson;
export const NEWS: readonly NewsItem[] = newsJson;

export interface Contact {
  address: string;
  phones: readonly { label: string; tel: string }[];
  email: string;
}

export const CONTACT: Contact = contactJson;

export const ADMISSION_DOCS: readonly string[] = admissionDocsJson;
