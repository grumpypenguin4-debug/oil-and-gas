import { test as base } from '@playwright/test';
import { FirestoreMock } from './firestore-mock';

export { expect } from '@playwright/test';

/** كل الاختبارات تقرأ أخباراً وهمية (فارغة ما لم تُملأ `db`)، فلا يصل طلب إلى قاعدة البيانات الحقيقية. */
export const test = base.extend<{ db: FirestoreMock }>({
  // eslint-disable-next-line no-empty-pattern
  db: async ({}, use) => use(new FirestoreMock()),
  page: async ({ page, db }, use) => {
    await page.route('https://firestore.googleapis.com/**', async (route) => {
      if (!(await db.handle(route))) await route.abort();
    });
    await use(page);
  },
});
