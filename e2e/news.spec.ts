import AxeBuilder from '@axe-core/playwright';
import { mockFirebase } from './helpers/firebase-mock';
import { FirestoreMock, NewsSeed } from './helpers/firestore-mock';
import { expect, test } from './helpers/test';

const SEED: NewsSeed[] = [
  { id: 'n1', title: 'الخبر الأول', date: '2026-01-10', body: 'نص الخبر الأول', published: true },
  { id: 'n2', title: 'الخبر الثاني', date: '2026-02-10', body: 'فقرة أولى\n\n<b>فقرة ثانية</b>', published: true },
  { id: 'n3', title: 'الخبر الثالث', date: '2026-03-10', body: 'نص', published: true },
  { id: 'n4', title: 'الخبر الرابع', date: '2026-04-10', body: 'نص', published: true },
  { id: 'draft', title: 'خبر مخفي', date: '2026-05-10', body: 'سري', published: false },
];

test.describe('الأخبار في الموقع', () => {
  test.describe('مع أخبار منشورة', () => {
    test.use({ db: new FirestoreMock(SEED) });

    test('الرئيسية تعرض آخر ثلاثة منشورة، و«كل الأخبار» تعرضها كلها دون المخفي', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#news app-news-card h3')).toHaveText(['الخبر الرابع', 'الخبر الثالث', 'الخبر الثاني']);
      await expect(page.locator('#news .card__date').first()).toHaveText('10 أبريل 2026');
      await page.getByRole('link', { name: 'كل الأخبار' }).click();
      await expect(page).toHaveURL(/\/news$/);
      await expect(page.locator('app-news-card')).toHaveCount(4);
      await expect(page.locator('main')).not.toContainText('خبر مخفي');
    });

    test('صفحة الخبر: عنوانه وتاريخه وفقراته نصاً عادياً، وتعمل عند فتح رابطها مباشرة', async ({ page }) => {
      await page.goto('/news');
      await page.getByRole('link', { name: 'اقرأ الخبر: الخبر الثاني' }).click();
      await expect(page).toHaveURL(/\/news\/n2$/);
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('الخبر الثاني');
      await expect(page).toHaveTitle('الخبر الثاني | معهد الزاوية العالي');
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'فقرة أولى');
      await expect(page.locator('.page-hero')).toContainText('10 فبراير 2026');
      await expect(page.locator('.article p')).toHaveText(['فقرة أولى', '<b>فقرة ثانية</b>']);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(violations.map((v) => v.id)).toEqual([]);
      await page.setViewportSize({ width: 320, height: 700 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      await page.getByRole('link', { name: 'كل الأخبار' }).click();
      await expect(page).toHaveURL(/\/news$/);
    });

    test('خبر مخفي أو غير موجود: رسالة واضحة ولا يظهر محتواه', async ({ page }) => {
      for (const id of ['draft', 'no-such-item']) {
        await page.goto(`/news/${id}`);
        await expect(page.getByRole('alert')).toContainText('غير موجود');
        await expect(page.locator('main')).not.toContainText('سري');
      }
    });
  });

  test('بلا أخبار: صفحة الأخبار تقول ذلك، وانقطاع الاتصال له رسالة وإعادة محاولة', async ({ page, db }) => {
    await page.goto('/news');
    await expect(page.locator('main')).toContainText('لا توجد أخبار منشورة حالياً');
    db.mode = 'offline';
    await page.reload();
    await expect(page.getByRole('alert')).toContainText('تعذّر التحميل');
    db.mode = 'ok';
    await page.getByRole('button', { name: 'إعادة المحاولة' }).click();
    await expect(page.locator('main')).toContainText('لا توجد أخبار منشورة حالياً');
  });

  test('ما ينشره المسؤول من اللوحة يظهر في الموقع فوراً، وما يخفيه يختفي', async ({ page }) => {
    const db = new FirestoreMock([{ ...SEED[0], published: false }]);
    await mockFirebase(page, 'ok', undefined, db);
    await page.goto('/admin/login');
    await page.getByLabel('البريد الإلكتروني').fill('admin@zog.test');
    await page.getByLabel('كلمة المرور').fill('a-long-password');
    await page.getByRole('button', { name: 'دخول' }).click();
    for (const [button, count] of [['نشر: الخبر الأول', 1], ['إخفاء: الخبر الأول', 0]] as const) {
      await page.getByRole('button', { name: button }).click();
      await expect(page.getByRole('status')).not.toBeEmpty();
      await page.getByRole('link', { name: 'عرض الموقع' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toContainText('قطاع الطاقة');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('#news app-news-card')).toHaveCount(count);
      await page.goBack();
    }
  });
});
