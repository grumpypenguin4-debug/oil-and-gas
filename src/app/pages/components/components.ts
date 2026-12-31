import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { DEPARTMENTS } from '../../core/content';
import { TranslatePipe, translate } from '../../core/i18n';
import { NewsSummary } from '../../core/news/news';
import { DepartmentCard } from '../../shared/department-card/department-card';
import { NewsCard } from '../../shared/news-card/news-card';

interface Swatch {
  token: string;
  hex: string;
  role: string;
}

interface TypeSample {
  key: string;
  px: number;
  head: boolean;
}

@Component({
  selector: 'app-components',
  imports: [RouterLink, TranslatePipe, DepartmentCard, NewsCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './components.scss',
  templateUrl: './components.html',
})
export class Components {
  protected readonly swatches: readonly Swatch[] = [
    { token: '--ink', hex: '#0f2e3d', role: 'ink' },
    { token: '--deep', hex: '#164154', role: 'deep' },
    { token: '--sea', hex: '#2c6379', role: 'sea' },
    { token: '--steel', hex: '#3f7a90', role: 'steel' },
    { token: '--amber', hex: '#e8a33d', role: 'amber' },
    { token: '--amber-text', hex: '#9a5b10', role: 'amberText' },
    { token: '--surface', hex: '#f5f7f8', role: 'surface' },
    { token: '--white', hex: '#ffffff', role: 'white' },
    { token: '--line', hex: '#d5dee2', role: 'line' },
    { token: '--text-2', hex: '#3f5560', role: 'text2' },
    { token: '--text-on-dark', hex: '#d3e0e6', role: 'textOnDark' },
    { token: '--layer-1', hex: '#1e4a5e', role: 'layer1' },
  ];

  protected readonly typeSamples: readonly TypeSample[] = [
    { key: 'h1', px: 56, head: true },
    { key: 'title', px: 38, head: true },
    { key: 'card', px: 28, head: true },
    { key: 'news', px: 23, head: true },
    { key: 'lead', px: 19, head: false },
    { key: 'body', px: 18, head: false },
    { key: 'small', px: 15, head: false },
  ];

  protected readonly departments = DEPARTMENTS;
  protected readonly newsItem: NewsSummary = {
    id: 'sample',
    title: translate('components.newsSample'),
    date: '2026-12-31',
    createdAt: 0,
  };

  constructor() {
    const meta = inject(Meta);
    const tag = meta.addTag({ name: 'robots', content: 'noindex' });
    inject(DestroyRef).onDestroy(() => {
      if (tag) meta.removeTagElement(tag);
    });
  }
}
