import { DemoNewsItem, readDemoNews, writeDemoNews } from '../../core/news/demo-news';
import { sortNews } from '../../core/news/news';

/** ما يكتبه المسؤول. الحدود مطابقة لدالة validNews في `firebase/firestore.rules`. */
export interface NewsDraft {
  title: string;
  date: string;
  body: string;
  published: boolean;
}

export interface NewsRecord extends NewsDraft {
  id: string;
  createdAt: number;
}

export const NEWS_LIMITS = { title: 150, body: 20000 } as const;

export type NewsErrorCode = 'forbidden' | 'signed-out' | 'network' | 'not-found' | 'quota' | 'unknown';

export class NewsError extends Error {
  constructor(readonly code: NewsErrorCode) {
    super(code);
  }
}

export const newsErrorCode = (e: unknown): NewsErrorCode => (e instanceof NewsError ? e.code : 'unknown');

/** حدّ التخزين بين صفحات اللوحة وقاعدة البيانات. كل فشل يصل على شكل NewsError. */
export interface NewsStore {
  /** كل الأخبار (المنشورة والمخفية)، الأحدث أولاً. */
  list(): Promise<NewsRecord[]>;
  get(id: string): Promise<NewsRecord | null>;
  create(draft: NewsDraft): Promise<string>;
  update(id: string, changes: Partial<NewsDraft>): Promise<void>;
  remove(id: string): Promise<void>;
}

/** للتطوير المحلي فقط (`npm start`)، ويُحذف من البناء النهائي. */
export class DemoNewsStore implements NewsStore {
  async list(): Promise<NewsRecord[]> {
    return sortNews(readDemoNews());
  }

  async get(id: string): Promise<NewsRecord | null> {
    return readDemoNews().find((n) => n.id === id) ?? null;
  }

  async create(draft: NewsDraft): Promise<string> {
    const item: DemoNewsItem = { ...draft, id: crypto.randomUUID(), createdAt: Date.now() };
    writeDemoNews([...readDemoNews(), item]);
    return item.id;
  }

  async update(id: string, changes: Partial<NewsDraft>): Promise<void> {
    const items = readDemoNews();
    if (!items.some((n) => n.id === id)) throw new NewsError('not-found');
    writeDemoNews(items.map((n) => (n.id === id ? { ...n, ...changes } : n)));
  }

  async remove(id: string): Promise<void> {
    writeDemoNews(readDemoNews().filter((n) => n.id !== id));
  }
}
