import quality from '../../src/content/ar/quality.json';
import site from '../../src/content/site.json';

export const SITE = site;

/** كل صفحات الموقع العامة التي تُولَّد مسبقاً وتظهر في محركات البحث. أضف كل صفحة جديدة هنا. */
export const PUBLIC_PAGES = [
  '/',
  '/about',
  '/admission',
  '/contact',
  '/news',
  '/privacy',
  ...(quality.sections.length ? ['/quality'] : []),
  '/departments/chemical',
  '/departments/petroleum',
  '/departments/environmental',
  '/departments/it',
];
