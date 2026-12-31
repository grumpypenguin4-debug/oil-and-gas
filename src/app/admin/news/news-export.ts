import { today } from '../../core/news/news';
import { NewsRecord } from './news-store';

/** ينزّل الأخبار في ملف JSON يُقرأ بأي محرر نصوص. */
export function downloadNews(items: readonly NewsRecord[]): void {
  const news = items.map((n) => ({ ...n, createdAt: new Date(n.createdAt).toISOString() }));
  const json = JSON.stringify({ exportedAt: new Date().toISOString(), news }, null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `news-${today()}.json`;
  link.click();
  // بعد مهلة: بعض المتصفحات تبدأ التنزيل متأخرة قليلاً
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
