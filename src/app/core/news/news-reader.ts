import { InjectionToken } from '@angular/core';
import { readDemoNews } from './demo-news';
import { FIREBASE_PROJECT_ID } from './firestore-project';
import { NewsArticle, NewsSummary, sortNews } from './news';

declare const ngDevMode: boolean | undefined;

/** قراءة الموقع العام للأخبار المنشورة. */
export interface NewsReader {
  /** المنشور فقط، الأحدث أولاً. */
  list(): Promise<NewsSummary[]>;
  /** null = غير موجود أو غير منشور. */
  get(id: string): Promise<NewsArticle | null>;
  /** ينسى القائمة المحفوظة، بعد تعديل من اللوحة. */
  clear(): void;
}

interface FirestoreDocument {
  name: string;
  fields?: Record<string, { stringValue?: string; timestampValue?: string } | undefined>;
}

const BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;

/** العناوين والتواريخ فقط: نص الخبر يُحمَّل في صفحته. قواعد الأمان ترفض أي استعلام لا يشترط published. */
const LIST_QUERY = JSON.stringify({
  structuredQuery: {
    select: { fields: ['title', 'date', 'createdAt'].map((fieldPath) => ({ fieldPath })) },
    from: [{ collectionId: 'news' }],
    where: { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } },
  },
});

const LIST_TTL_MS = 5 * 60 * 1000;

function toArticle({ name, fields }: FirestoreDocument): NewsArticle {
  return {
    id: name.slice(name.lastIndexOf('/') + 1),
    title: fields?.['title']?.stringValue ?? '',
    date: fields?.['date']?.stringValue ?? '',
    body: fields?.['body']?.stringValue ?? '',
    createdAt: Date.parse(fields?.['createdAt']?.timestampValue ?? '') || 0,
  };
}

/**
 * يقرأ من Firestore بطلب عادي (REST) دون مكتبة Firebase، فلا يتحمّل الزائر حجمها.
 * القائمة تُحفظ في الذاكرة خمس دقائق توفيراً لحد القراءة المجاني. الفشل لا يُحفظ.
 */
export class FirestoreNewsReader implements NewsReader {
  private cache: { at: number; list: Promise<NewsSummary[]> } | null = null;

  list(): Promise<NewsSummary[]> {
    if (this.cache && Date.now() - this.cache.at < LIST_TTL_MS) return this.cache.list;
    const entry = { at: Date.now(), list: this.fetchList() };
    this.cache = entry;
    entry.list.catch(() => {
      if (this.cache === entry) this.cache = null;
    });
    return entry.list;
  }

  private async fetchList(): Promise<NewsSummary[]> {
    const response = await fetch(`${BASE}:runQuery`, { method: 'POST', body: LIST_QUERY });
    if (!response.ok) throw new Error(`news list: ${response.status}`);
    const rows = (await response.json()) as { document?: FirestoreDocument }[];
    return sortNews(rows.flatMap((row) => (row.document ? [toArticle(row.document)] : [])));
  }

  async get(id: string): Promise<NewsArticle | null> {
    const response = await fetch(`${BASE}/news/${encodeURIComponent(id)}`);
    // القواعد تجيب بـ 403 عن غير المنشور وعن غير الموجود معاً
    if (response.status === 403 || response.status === 404) return null;
    if (!response.ok) throw new Error(`news item: ${response.status}`);
    return toArticle((await response.json()) as FirestoreDocument);
  }

  clear(): void {
    this.cache = null;
  }
}

/** للتطوير المحلي فقط (`npm start`)، ويُحذف من البناء النهائي. */
export class DemoNewsReader implements NewsReader {
  async list(): Promise<NewsSummary[]> {
    return sortNews(readDemoNews().filter((n) => n.published));
  }

  async get(id: string): Promise<NewsArticle | null> {
    return readDemoNews().find((n) => n.published && n.id === id) ?? null;
  }

  clear(): void {
    /* لا ذاكرة */
  }
}

export const NEWS_READER = new InjectionToken<NewsReader>('NEWS_READER', {
  providedIn: 'root',
  factory: () => (typeof ngDevMode !== 'undefined' && ngDevMode ? new DemoNewsReader() : new FirestoreNewsReader()),
});
