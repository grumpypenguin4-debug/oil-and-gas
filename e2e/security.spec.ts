import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { mockFirebase } from './helpers/firebase-mock';
import { FirestoreMock } from './helpers/firestore-mock';
import { PUBLIC_PAGES } from './helpers/pages';
import { expect, test } from './helpers/test';

const HEADERS = readFileSync(join(process.cwd(), 'dist', 'oil-and-gas', 'browser', '_headers'), 'utf8');
const header = (name: string): string => HEADERS.match(new RegExp(`^  ${name}: (.*)$`, 'm'))?.[1] ?? '';

/** خادم الاختبار لا يقرأ `_headers`، فتُضاف سياسة الأمان الحقيقية إلى كل صفحة هنا. */
async function withPolicy(page: Page): Promise<string[]> {
  const blocked: string[] = [];
  page.on('console', (m) => {
    if (/Content Security Policy/i.test(m.text())) blocked.push(m.text());
  });
  await page.route(
    (url) => url.origin === 'http://localhost:4000' && !/\.\w+$/.test(url.pathname),
    async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        headers: { ...response.headers(), 'content-security-policy': header('Content-Security-Policy') },
      });
    },
  );
  return blocked;
}

test('رؤوس الأمان الأساسية موجودة ولا تسمح بسكربت مضمَّن غير معروف', () => {
  const policy = header('Content-Security-Policy');
  expect(policy).not.toContain('__SCRIPT_HASHES__');
  expect(policy.match(/script-src ([^;]*)/)?.[1]).not.toContain('unsafe');
  expect(policy).toContain("frame-ancestors 'none'");
  for (const name of ['Strict-Transport-Security', 'X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']) {
    expect(header(name), name).not.toBe('');
  }
});

test('كل الصفحات العامة تعمل تحت سياسة الأمان دون منع شيء', async ({ page }) => {
  const blocked = await withPolicy(page);
  for (const path of [...PUBLIC_PAGES, '/components']) {
    await page.goto(path);
    // الأنماط الكاملة وصلت (تُحمَّل بسكربت مضمَّن تجيزه السياسة)
    expect(await page.locator('link[rel="stylesheet"]').evaluateAll((l) => l.every((x) => (x as HTMLLinkElement).media !== 'print')), path).toBe(true);
  }
  expect(blocked).toEqual([]);
});

test('السياسة تمنع سكربتاً دخيلاً', async ({ page }) => {
  const blocked = await withPolicy(page);
  await page.goto('/');
  await page.evaluate(() => {
    const s = document.createElement('script');
    s.textContent = 'window.intruder = true';
    document.body.append(s);
  });
  expect(await page.evaluate(() => 'intruder' in window)).toBe(false);
  expect(blocked.length).toBeGreaterThan(0);
});

test('الدخول إلى اللوحة وقراءة الأخبار وتصديرها تعمل تحت السياسة', async ({ page }) => {
  const blocked = await withPolicy(page);
  const db = new FirestoreMock([{ id: 'n1', title: 'خبر', date: '2026-06-10', body: 'نص', published: true }]);
  await mockFirebase(page, 'ok', undefined, db);
  await page.goto('/admin/login');
  await page.getByLabel('البريد الإلكتروني').fill('admin@zog.test');
  await page.getByLabel('كلمة المرور').fill('a-long-password');
  await page.getByRole('button', { name: 'دخول' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'الأخبار' })).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'تصدير الأخبار' }).click();
  await download;
  expect(blocked).toEqual([]);
});
