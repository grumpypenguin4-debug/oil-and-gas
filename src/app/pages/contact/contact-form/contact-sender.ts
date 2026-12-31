import { InjectionToken } from '@angular/core';
import { SITE } from '../../../core/site-config';

declare const ngDevMode: boolean | undefined;

const isDev = (): boolean => typeof ngDevMode !== 'undefined' && !!ngDevMode;

export const CONTACT_ENDPOINT = 'https://api.web3forms.com/submit';

/** يرسل حقول النموذج، ويرمي خطأ إن لم تؤكد الخدمة الاستلام. */
export type ContactSender = (data: FormData) => Promise<void>;

export const sendToWeb3Forms: ContactSender = async (data) => {
  const response = await fetch(CONTACT_ENDPOINT, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: data,
    signal: AbortSignal.timeout(20_000),
  });
  const result = (await response.json().catch(() => null)) as { success?: boolean } | null;
  if (!response.ok || !result?.success) throw new Error(`contact form: ${response.status}`);
};

/** التطوير المحلي (`npm start`) لا يرسل شيئاً: يعرض النموذج ويتظاهر بالنجاح. */
export const CONTACT_SENDER = new InjectionToken<ContactSender>('CONTACT_SENDER', {
  providedIn: 'root',
  factory: () => (isDev() ? async () => undefined : sendToWeb3Forms),
});

export const CONTACT_FORM_ENABLED = new InjectionToken<boolean>('CONTACT_FORM_ENABLED', {
  providedIn: 'root',
  factory: () => isDev() || !!SITE.contactFormKey,
});
