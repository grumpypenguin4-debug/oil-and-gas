import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { Page } from '@playwright/test';
import { mockFirebase } from './helpers/firebase-mock';
import { FirestoreMock } from './helpers/firestore-mock';
import { expect, test } from './helpers/test';

const SEED = [
  { id: 'old', title: 'خبر قديم', date: '2026-01-05', body: 'نص قديم', published: true },
  { id: 'recent', title: 'خبر حديث', date: '2026-06-10', body: 'نص حديث', published: false },
];

async function openPanel(page: Page, db: FirestoreMock) {
  const unexpected = await mockFirebase(page, 'ok', undefined, db);
  await page.goto('/admin/login');
  await page.getByLabel('البريد الإلكتروني').fill('admin@zog.test');
  await page.getByLabel('كلمة المرور').fill('a-long-password');
  await page.getByRole('button', { name: 'دخول' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'الأخبار' })).toBeVisible();
  return unexpected;
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].target.join(' ')}`)).toEqual([]);
}

test.describe('إدارة الأخبار في /admin', () => {
  test('إضافة خبر ثم نشره وتعديله وحذفه، وكل خطوة تُحفظ في قاعدة البيانات', async ({ page }) => {
    const db = new FirestoreMock();
    const unexpected = await openPanel(page, db);
    await expect(page.getByText('لا توجد أخبار بعد')).toBeVisible();

    await page.getByRole('link', { name: 'إضافة خبر' }).click();
    await page.getByLabel('العنوان').fill('بدء التسجيل');
    await page.getByLabel('التاريخ').fill('2026-09-01');
    await page.getByLabel('نص الخبر').fill('الفقرة الأولى\nالفقرة الثانية');
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('status')).toHaveText('أُضيف الخبر.');
    expect(db.docs.size).toBe(1);
    const [id] = db.docs.keys();
    expect(Object.keys(db.docs.get(id)!).sort()).toEqual(['body', 'createdAt', 'date', 'published', 'title', 'updatedAt']);
    expect(db.docs.get(id)!['published'].booleanValue).toBe(false);

    await page.getByRole('button', { name: 'نشر: بدء التسجيل' }).click();
    await expect(page.getByRole('status')).toContainText('نُشر الخبر');
    expect(db.docs.get(id)!['published'].booleanValue).toBe(true);

    await page.getByRole('link', { name: 'تعديل: بدء التسجيل' }).click();
    await expect(page.getByLabel('نص الخبر')).toHaveValue('الفقرة الأولى\nالفقرة الثانية');
    await page.getByLabel('العنوان').fill('تمديد التسجيل');
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'تمديد التسجيل' })).toBeVisible();
    expect(db.docs.get(id)!['title'].stringValue).toBe('تمديد التسجيل');

    await page.getByRole('button', { name: 'حذف: تمديد التسجيل' }).click();
    await expect(page.getByRole('button', { name: 'إلغاء' })).toBeFocused();
    expect(db.docs.size).toBe(1); // لا حذف قبل التأكيد
    await page.getByRole('button', { name: 'نعم، احذف' }).click();
    await expect(page.getByRole('status')).toBeFocused();
    expect(db.docs.size).toBe(0);
    expect(unexpected).toEqual([]);
  });

  test('الأحدث أولاً، والصفحتان متاحتان وبلا تمرير أفقي عند 320px', async ({ page }) => {
    await openPanel(page, new FirestoreMock(SEED));
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(['خبر حديث', 'خبر قديم']);
    await page.setViewportSize({ width: 320, height: 700 });
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await expectAccessible(page);
    expect(await overflow()).toBeLessThanOrEqual(0);
    await page.getByRole('link', { name: 'إضافة خبر' }).click();
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page.getByLabel('العنوان')).toBeFocused();
    await expectAccessible(page);
    expect(await overflow()).toBeLessThanOrEqual(0);
  });

  test('تصدير الأخبار ينزّل ملفاً فيه المنشور والمخفي بنصوصهما', async ({ page }) => {
    await openPanel(page, new FirestoreMock(SEED));
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'تصدير الأخبار' }).click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/^news-\d{4}-\d{2}-\d{2}\.json$/);
    const { news } = JSON.parse(await readFile(await file.path(), 'utf8'));
    expect(news).toEqual([
      { ...SEED[1], createdAt: '2026-01-01T00:00:00.000Z' },
      { ...SEED[0], createdAt: '2026-01-01T00:00:00.000Z' },
    ]);
  });

  test('رفض قاعدة البيانات أو انقطاع الاتصال: رسالة واضحة ولا يضيع النص المكتوب', async ({ page }) => {
    const db = new FirestoreMock(SEED);
    await openPanel(page, db);
    await page.getByRole('link', { name: 'تعديل: خبر قديم' }).click();
    await page.getByLabel('نص الخبر').fill('نص جديد');
    db.mode = 'denied';
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page.getByRole('alert')).toContainText('قواعد Firestore');
    db.mode = 'offline';
    await page.getByRole('button', { name: 'حفظ' }).click();
    await expect(page.getByRole('alert')).toContainText('تعذّر الاتصال');
    await expect(page.getByLabel('نص الخبر')).toHaveValue('نص جديد');
  });
});
