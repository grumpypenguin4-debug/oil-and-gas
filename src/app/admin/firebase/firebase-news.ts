import type { DocumentData, DocumentSnapshot, Firestore, Timestamp } from 'firebase/firestore/lite';
import { sortNews } from '../../core/news/news';
import { NewsDraft, NewsError, NewsErrorCode, NewsRecord, NewsStore } from '../news/news-store';
import { getFirebaseApp } from './firebase-app';

type Lite = typeof import('firebase/firestore/lite');

const COLLECTION = 'news';

/** يحوّل خطأ Firestore إلى رمز نعرضه برسالة عربية. */
export function mapFirestoreError(e: unknown): NewsErrorCode {
  // تعذّر تحميل المكتبة نفسها
  if (e instanceof TypeError) return 'network';
  switch ((e as { code?: string } | null)?.code) {
    case 'permission-denied':
      return 'forbidden';
    case 'unauthenticated':
      return 'signed-out';
    case 'unknown': // هكذا تصف نسخة lite طلباً لم يصل إلى الخادم أصلاً
    case 'unavailable':
    case 'deadline-exceeded':
      return 'network';
    case 'not-found':
      return 'not-found';
    case 'resource-exhausted':
      return 'quota';
    default:
      return 'unknown';
  }
}

function toRecord(snapshot: DocumentSnapshot<DocumentData>): NewsRecord {
  const d = snapshot.data() ?? {};
  return {
    id: snapshot.id,
    title: String(d['title'] ?? ''),
    date: String(d['date'] ?? ''),
    body: String(d['body'] ?? ''),
    published: d['published'] === true,
    createdAt: (d['createdAt'] as Timestamp | undefined)?.toMillis() ?? 0,
  };
}

/**
 * الأخبار في Firestore. نستعمل نسخة lite (طلبات عادية بلا اتصال دائم): أصغر، والكتابة تفشل فوراً
 * عند انقطاع الإنترنت بدل أن تنتظر بصمت.
 */
export class FirebaseNews implements NewsStore {
  private async run<T>(action: (lite: Lite, db: Firestore) => Promise<T>): Promise<T> {
    try {
      const [app, lite] = await Promise.all([getFirebaseApp(), import('firebase/firestore/lite')]);
      return await action(lite, lite.getFirestore(app));
    } catch (e) {
      throw new NewsError(mapFirestoreError(e));
    }
  }

  list(): Promise<NewsRecord[]> {
    return this.run(async (lite, db) => {
      const { docs } = await lite.getDocs(lite.collection(db, COLLECTION));
      return sortNews(docs.map(toRecord));
    });
  }

  get(id: string): Promise<NewsRecord | null> {
    return this.run(async (lite, db) => {
      const snapshot = await lite.getDoc(lite.doc(db, COLLECTION, id));
      return snapshot.exists() ? toRecord(snapshot) : null;
    });
  }

  create({ title, date, body, published }: NewsDraft): Promise<string> {
    return this.run(async (lite, db) => {
      const now = lite.serverTimestamp();
      const ref = await lite.addDoc(lite.collection(db, COLLECTION), {
        title,
        date,
        body,
        published,
        createdAt: now,
        updatedAt: now,
      });
      return ref.id;
    });
  }

  update(id: string, changes: Partial<NewsDraft>): Promise<void> {
    return this.run((lite, db) =>
      lite.updateDoc(lite.doc(db, COLLECTION, id), { ...changes, updatedAt: lite.serverTimestamp() }),
    );
  }

  remove(id: string): Promise<void> {
    return this.run((lite, db) => lite.deleteDoc(lite.doc(db, COLLECTION, id)));
  }
}
