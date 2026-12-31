import { Routes } from '@angular/router';
import { lazyGuard } from '../core/lazy-guard';
import type { AdminNewsForm } from './pages/news-form/news-form';

const newsForm = {
  loadComponent: () => import('./pages/news-form/news-form').then((m) => m.AdminNewsForm),
  // النموذج نفسه يقرر: يسأل قبل الخروج إن وُجدت تعديلات غير محفوظة
  canDeactivate: [(form: AdminNewsForm) => form.canLeave()],
};

/**
 * مسارات اللوحة. كل ما فيها كسول (مكونات وحرّاس) حتى لا يتحمّل زوار الموقع شيئاً منها.
 * لا تضع هنا استيراداً ثابتاً لكود اللوحة.
 */
export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin-shell').then((m) => m.AdminShell),
    children: [
      {
        path: 'login',
        title: 'تسجيل الدخول | لوحة التحكم',
        canActivate: [lazyGuard(() => import('./auth/auth.guard').then((m) => m.loggedOutGuard))],
        loadComponent: () => import('./pages/login/login').then((m) => m.AdminLogin),
      },
      {
        path: '',
        canActivate: [lazyGuard(() => import('./auth/auth.guard').then((m) => m.authGuard))],
        loadComponent: () => import('./layout/admin-layout').then((m) => m.AdminLayout),
        children: [
          {
            path: '',
            title: 'لوحة التحكم | معهد الزاوية العالي',
            loadComponent: () => import('./pages/news/admin-news').then((m) => m.AdminNews),
          },
          { path: 'news/new', title: 'خبر جديد | لوحة التحكم', ...newsForm },
          { path: 'news/:id', title: 'تعديل خبر | لوحة التحكم', ...newsForm },
        ],
      },
      { path: '**', redirectTo: '' },
    ],
  },
];
