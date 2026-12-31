import { Routes } from '@angular/router';
import { ADMIN_ROUTES } from './admin/admin.routes';
import { DEPARTMENTS, QUALITY } from './core/content';

export const routes: Routes = [
  {
    path: '',
    title: 'معهد الزاوية العالي لعلوم وتقنيات النفط والغاز',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'about',
    title: 'عن المعهد | معهد الزاوية العالي',
    loadComponent: () => import('./pages/about/about').then((m) => m.AboutPage),
  },
  {
    path: 'contact',
    title: 'التواصل | معهد الزاوية العالي',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.ContactPage),
  },
  {
    path: 'privacy',
    title: 'سياسة الخصوصية | معهد الزاوية العالي',
    loadComponent: () => import('./pages/privacy/privacy').then((m) => m.PrivacyPage),
  },
  ...(QUALITY.sections.length
    ? [
        {
          path: 'quality',
          title: 'الجودة وضمان الجودة | معهد الزاوية العالي',
          loadComponent: () => import('./pages/quality/quality').then((m) => m.QualityPage),
        },
      ]
    : []),
  {
    path: 'news',
    title: 'الأخبار | معهد الزاوية العالي',
    loadComponent: () => import('./pages/news/news').then((m) => m.NewsPage),
  },
  {
    path: 'news/:id',
    title: 'الأخبار | معهد الزاوية العالي',
    loadComponent: () => import('./pages/news-article/news-article').then((m) => m.NewsArticlePage),
  },
  {
    path: 'admission',
    title: 'القبول والتسجيل | معهد الزاوية العالي',
    loadComponent: () => import('./pages/admission/admission').then((m) => m.AdmissionPage),
  },
  {
    path: 'departments/:id',
    // معرّف غير معروف يسقط إلى صفحة 404
    canMatch: [(_route, segments) => DEPARTMENTS.some((d) => d.id === segments[1]?.path)],
    title: (route) => {
      const name = DEPARTMENTS.find((d) => d.id === route.paramMap.get('id'))?.name;
      return `${name} | معهد الزاوية العالي`;
    },
    loadComponent: () => import('./pages/department/department').then((m) => m.DepartmentPage),
  },
  {
    path: 'components',
    title: 'مراجعة المكونات',
    loadComponent: () => import('./pages/components/components').then((m) => m.Components),
  },
  {
    path: 'admin',
    children: ADMIN_ROUTES,
  },
  {
    // تُولَّد منها 404.html التي تعرضها الاستضافة لأي عنوان مجهول
    path: '404',
    title: 'الصفحة غير موجودة',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
  {
    path: '**',
    title: 'الصفحة غير موجودة',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
