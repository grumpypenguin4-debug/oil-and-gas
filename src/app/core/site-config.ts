import siteJson from '../../content/site.json';

export interface SiteConfig {
  /** عنوان الموقع المنشور بلا شرطة في آخره، مثل https://example.edu.ly. فارغ = لم يُحدَّد بعد. */
  url: string;
  /** مفتاح Web3Forms لنموذج التواصل. ليس سراً: يظهر في كل رسالة. فارغ = النموذج مخفي في الموقع المنشور. */
  contactFormKey: string;
}

export const SITE: SiteConfig = siteJson;

/**
 * الرابط الكامل لصفحة. الصفحات المولَّدة تُقدَّم بشرطة في آخرها (Cloudflare Pages يحوّل إليها)،
 * فيُكتب الرابط الأساسي بالصيغة نفسها حتى لا يشير إلى تحويل.
 */
export function absoluteUrl(path: string, base: string = SITE.url): string {
  if (!base) return '';
  const clean = path.split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
  return `${base.replace(/\/+$/, '')}/${clean ? `${clean}/` : ''}`;
}
