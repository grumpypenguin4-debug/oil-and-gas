import AxeBuilder from '@axe-core/playwright';
import { SITE } from './helpers/pages';
import { expect, test } from './helpers/test';

test('النموذج مخفي ما دام مفتاح الإرسال غير مضاف', async ({ page }) => {
  test.skip(!!SITE.contactFormKey, 'المفتاح مضاف');
  await page.goto('/contact');
  await expect(page.getByRole('heading', { name: 'بيانات التواصل' })).toBeVisible();
  await expect(page.locator('form')).toHaveCount(0);
});

test.describe('نموذج التواصل', () => {
  test.skip(!SITE.contactFormKey, 'لا مفتاح في src/content/site.json بعد');

  test('الحقول الفارغة تُنبَّه، والرسالة الصحيحة تُرسل مرة واحدة', async ({ page }) => {
    const sent: string[] = [];
    await page.route('https://api.web3forms.com/**', async (route) => {
      sent.push(route.request().postData() ?? '');
      await route.fulfill({
        json: { success: true },
        headers: { 'access-control-allow-origin': '*' },
      });
    });
    await page.goto('/contact');
    const send = page.getByRole('button', { name: 'إرسال' });
    await send.click();
    await expect(page.getByText('هذا الحقل مطلوب.')).toHaveCount(3);
    await expect(page.getByLabel('الاسم')).toBeFocused();
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);

    await page.getByLabel('الاسم').fill('سالم');
    await page.getByLabel('البريد الإلكتروني').fill('salem@example.com');
    await page.getByLabel('الرسالة').fill('متى يبدأ التسجيل؟');
    await send.click();
    await expect(page.getByRole('status')).toContainText('وصلت رسالتك');
    expect(sent).toHaveLength(1);
    expect(sent[0]).toContain(SITE.contactFormKey);
    expect(sent[0]).not.toContain('botcheck');
  });

  test('عند الفشل يبقى النص ويظهر بريد المعهد', async ({ page }) => {
    await page.route('https://api.web3forms.com/**', (route) => route.abort());
    await page.goto('/contact');
    await page.getByLabel('الاسم').fill('سالم');
    await page.getByLabel('البريد الإلكتروني').fill('salem@example.com');
    await page.getByLabel('الرسالة').fill('سؤال');
    await page.getByRole('button', { name: 'إرسال' }).click();
    await expect(page.getByRole('alert')).toContainText('zog@edu.ly');
    await expect(page.getByLabel('الرسالة')).toHaveValue('سؤال');
  });
});
