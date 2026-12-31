/** ما يظهر في القوائم والبطاقات. التاريخ بصيغة YYYY-MM-DD كما في قواعد Firestore. */
export interface NewsSummary {
  id: string;
  title: string;
  date: string;
  /** وقت الإنشاء (ميلي ثانية)، لترتيب أخبار اليوم الواحد */
  createdAt: number;
}

export interface NewsArticle extends NewsSummary {
  body: string;
}

const DATE_FORMAT = new Intl.DateTimeFormat('ar-LY-u-nu-latn', { dateStyle: 'long', timeZone: 'UTC' });

export function isValidNewsDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const d = new Date(`${date}T00:00:00Z`);
  // «2026-02-31» يحوّلها المتصفح إلى مارس، فنتأكد أن التاريخ لم يتغير
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === date;
}

/** «31 ديسمبر 2026». قيمة غير صالحة تُعرض كما هي. */
export function formatNewsDate(date: string): string {
  return isValidNewsDate(date) ? DATE_FORMAT.format(new Date(`${date}T00:00:00Z`)) : date;
}

/** الأحدث أولاً. */
export function sortNews<T extends NewsSummary>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}

/** كل سطر غير فارغ فقرة. */
export function newsParagraphs(body: string): string[] {
  return body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** تاريخ اليوم بتوقيت الجهاز بصيغة YYYY-MM-DD. */
export function today(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
