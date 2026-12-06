import departmentsJson from '../../content/ar/departments.json';
import newsJson from '../../content/ar/news.json';

export interface Department {
  id: string;
  name: string;
  color: string;
  text: string;
}

export interface NewsItem {
  id: string;
  title: string;
}

export const DEPARTMENTS: readonly Department[] = departmentsJson;
export const NEWS: readonly NewsItem[] = newsJson;
