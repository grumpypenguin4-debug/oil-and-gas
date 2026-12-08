import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'معهد الزاوية العالي لعلوم وتقنيات النفط والغاز',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'components',
    title: 'مراجعة المكونات',
    loadComponent: () => import('./pages/components/components').then((m) => m.Components),
  },
  {
    path: '**',
    title: 'الصفحة غير موجودة',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
