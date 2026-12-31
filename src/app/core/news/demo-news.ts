import { NewsArticle } from './news';

export interface DemoNewsItem extends NewsArticle {
  published: boolean;
}

const KEY = 'demo-news';

/**
 * أخبار تجريبية في متصفح المطوّر (`npm start`) بدل قاعدة البيانات الحقيقية.
 * تشترك فيها اللوحة والموقع، ولا وجود لها في البناء النهائي.
 */
export function readDemoNews(): DemoNewsItem[] {
  try {
    const items: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function writeDemoNews(items: readonly DemoNewsItem[]): void {
  localStorage.setItem(KEY, JSON.stringify(items));
}
