import { DOCUMENT, DestroyRef, inject } from '@angular/core';
import { ABOUT, CONTACT } from './content';
import { translate } from './i18n';
import { SITE, absoluteUrl } from './site-config';

const SCRIPT_ID = 'organization-data';

/** بيانات المعهد المنظمة لمحركات البحث (Schema.org). كلها من ملفات المحتوى نفسها. */
export function organizationData(url: string = SITE.url): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: `${translate('brand.line1')} ${translate('brand.line2')}`,
    description: ABOUT.summary[0],
    foundingDate: '2019',
    address: {
      '@type': 'PostalAddress',
      streetAddress: CONTACT.address.split('، ').slice(0, -2).join('، '),
      addressLocality: 'الزاوية',
      addressCountry: 'LY',
    },
    telephone: CONTACT.phones.map((p) => p.tel),
    email: CONTACT.email,
    ...(url && { url: absoluteUrl('/', url), logo: `${absoluteUrl('/', url)}assets/logo.png` }),
  };
}

/** يضيفها إلى الصفحة الحالية ويزيلها عند مغادرتها. يُستدعى من constructor. */
export function useOrganizationData(): void {
  const document = inject(DOCUMENT);
  let script = document.getElementById(SCRIPT_ID); // موجود مسبقاً في الصفحة المولَّدة
  if (!script) {
    script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(organizationData()).replace(/</g, '\\u003c');
    document.head.appendChild(script);
  }
  inject(DestroyRef).onDestroy(() => script.remove());
}
