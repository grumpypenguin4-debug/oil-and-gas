import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PUBLIC_PAGES, SITE } from './helpers/pages';
import { expect, test } from './helpers/test';

const DIST = join(process.cwd(), 'dist', 'oil-and-gas', 'browser');

test.describe('كل صفحة عامة', () => {
  for (const path of PUBLIC_PAGES) {
    test(`العربية والعنوان والوصف ووسوم المشاركة والعرض 375: ${path}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      await page.setViewportSize({ width: 375, height: 700 });
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      await expect(page.locator('h1')).toHaveCount(1);
      const title = await page.title();
      expect(title).not.toBe('');
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description).toBeTruthy();
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description!);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(SITE.url ? 1 : 0);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }

  test('العناوين والأوصاف لا تتكرر بين الصفحات', async ({ request }) => {
    const seen = new Map<string, string>();
    for (const path of PUBLIC_PAGES) {
      const html = await (await request.get(path)).text();
      for (const text of [html.match(/<title>(.*?)<\/title>/)?.[1], html.match(/name="description" content="(.*?)"/)?.[1]]) {
        expect(text, path).toBeTruthy();
        expect(seen.get(text!), `${path}: ${text}`).toBeUndefined();
        seen.set(text!, path);
      }
    }
  });
});

test.describe('دون جافاسكربت', () => {
  test.use({ javaScriptEnabled: false });

  test('المحتوى ظاهر في كل الصفحات العامة', async ({ page }) => {
    for (const path of PUBLIC_PAGES) {
      await page.goto(path);
      await expect(page.locator('h1'), path).toBeVisible();
      expect((await page.locator('main').innerText()).length, path).toBeGreaterThan(80);
    }
  });
});

test.describe('ملفات محركات البحث', () => {
  test('الرئيسية تحمل بيانات المعهد المنظمة مرة واحدة، وتزول في الصفحات الأخرى', async ({ page }) => {
    await page.goto('/');
    const script = page.locator('script[type="application/ld+json"]');
    await expect(script).toHaveCount(1);
    const data = JSON.parse((await script.textContent())!);
    expect(data['@type']).toBe('EducationalOrganization');
    expect(data.address.addressCountry).toBe('LY');
    await page.getByRole('link', { name: 'المزيد عن المعهد' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(script).toHaveCount(0);
  });

  test('404.html عربية ومحجوبة عن الأرشفة وفيها روابط مفيدة', () => {
    const html = readFileSync(join(DIST, '404.html'), 'utf8');
    expect(html).toContain('الصفحة غير موجودة');
    expect(html).toContain('<meta name="robots" content="noindex');
    expect(html).toContain('href="/admission"');
  });

  test('خريطة الموقع تضم كل الصفحات العامة وحدها بعد تحديد النطاق', () => {
    const file = join(DIST, 'sitemap.xml');
    test.skip(!SITE.url, 'لم يُحدَّد نطاق الموقع بعد');
    expect(existsSync(file)).toBe(true);
    const urls = [...readFileSync(file, 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(urls.sort()).toEqual(PUBLIC_PAGES.map((p) => `${SITE.url}${p === '/' ? '/' : `${p}/`}`).sort());
    expect(readFileSync(join(DIST, 'robots.txt'), 'utf8')).toContain(`Sitemap: ${SITE.url}/sitemap.xml`);
  });
});
