import { Route } from '@playwright/test';

interface Value {
  stringValue?: string;
  booleanValue?: boolean;
  timestampValue?: string;
}
type Fields = Record<string, Value>;

export interface NewsSeed {
  id: string;
  title: string;
  date: string;
  body: string;
  published: boolean;
}

const ROOT = 'projects/zog-institute/databases/(default)/documents';
const ALLOWED = ['title', 'date', 'body', 'published', 'createdAt', 'updatedAt'];

/**
 * مجموعة news في الذاكرة بصيغة REST التي تستعملها مكتبة Firestore والموقع،
 * وتطبّق القاعدتين الأساسيتين من `firebase/firestore.rules`: الزائر يقرأ المنشور فقط، والكتابة بدخول وبحقول محددة.
 */
export class FirestoreMock {
  readonly docs = new Map<string, Fields>();
  /** لمحاكاة أعطال قاعدة البيانات */
  mode: 'ok' | 'offline' | 'denied' = 'ok';
  requests = 0;

  constructor(seed: NewsSeed[] = []) {
    for (const { id, title, date, body, published } of seed) {
      this.docs.set(id, {
        title: { stringValue: title },
        date: { stringValue: date },
        body: { stringValue: body },
        published: { booleanValue: published },
        createdAt: { timestampValue: '2026-01-01T00:00:00Z' },
        updatedAt: { timestampValue: '2026-01-01T00:00:00Z' },
      });
    }
  }

  private document(id: string) {
    return { name: `${ROOT}/news/${id}`, fields: this.docs.get(id), createTime: '2026-01-01T00:00:00Z', updateTime: '2026-01-01T00:00:00Z' };
  }

  async handle(route: Route): Promise<boolean> {
    this.requests++;
    const request = route.request();
    const path = decodeURIComponent(new URL(request.url()).pathname);
    const reply = async (status: number, body: unknown) => {
      await route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(body) });
      return true;
    };
    const denied = () => reply(403, { error: { code: 403, message: 'Missing or insufficient permissions.', status: 'PERMISSION_DENIED' } });
    if (request.method() === 'OPTIONS') return reply(200, {});
    if (this.mode === 'offline') {
      await route.abort('failed');
      return true;
    }
    if (this.mode === 'denied') return denied();

    const signedIn = (request.headers()['authorization'] ?? '').startsWith('Bearer ');
    const readTime = new Date().toISOString();
    const isPublished = (id: string) => this.docs.get(id)?.['published']?.booleanValue === true;

    if (path.endsWith(':runQuery')) {
      const filter = request.postDataJSON().structuredQuery.where?.fieldFilter;
      const publishedOnly = filter?.field.fieldPath === 'published' && filter.op === 'EQUAL' && filter.value.booleanValue === true;
      if (!publishedOnly && !signedIn) return denied();
      const ids = [...this.docs.keys()].filter((id) => !publishedOnly || isPublished(id));
      return reply(200, ids.length ? ids.map((id) => ({ document: this.document(id), readTime })) : [{ readTime }]);
    }
    if (path.endsWith(':batchGet')) {
      const names: string[] = request.postDataJSON().documents;
      const id = names[0].split('/').pop()!;
      if (!signedIn && !isPublished(id)) return denied();
      return reply(200, [this.docs.has(id) ? { found: this.document(id), readTime } : { missing: names[0], readTime }]);
    }
    if (path.endsWith(':commit')) {
      if (!signedIn) return denied();
      for (const w of request.postDataJSON().writes) {
        const id = (w.delete ?? w.update.name).split('/').pop();
        if (w.delete) {
          this.docs.delete(id);
          continue;
        }
        if (w.currentDocument?.exists && !this.docs.has(id)) return reply(404, { error: { code: 404, message: 'No document to update', status: 'NOT_FOUND' } });
        const stamps = Object.fromEntries((w.updateTransforms ?? []).map((t: { fieldPath: string }) => [t.fieldPath, { timestampValue: readTime }]));
        const next: Fields = { ...(w.updateMask ? this.docs.get(id) : {}), ...w.update.fields, ...stamps };
        if (Object.keys(next).some((k) => !ALLOWED.includes(k))) return denied();
        this.docs.set(id, next);
      }
      return reply(200, { writeResults: [{ updateTime: readTime }], commitTime: readTime });
    }
    const single = path.match(/\/documents\/news\/([^/]+)$/);
    if (single && request.method() === 'GET') return isPublished(single[1]) ? reply(200, this.document(single[1])) : denied();
    return false;
  }
}
