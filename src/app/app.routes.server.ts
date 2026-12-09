import { RenderMode, ServerRoute } from '@angular/ssr';
import { DEPARTMENTS } from './core/content';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'departments/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => DEPARTMENTS.map((d) => ({ id: d.id })),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
