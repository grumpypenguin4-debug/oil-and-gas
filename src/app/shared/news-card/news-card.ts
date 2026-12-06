import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NewsItem } from '../../core/content';
import { TranslatePipe } from '../../core/i18n';

@Component({
  selector: 'app-news-card',
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './news-card.scss',
  template: `
    <article class="card">
      <p class="card__date">{{ 'news.date' | t }}</p>
      <h3>{{ item().title }}</h3>
      <a class="link-more" routerLink="/" fragment="news">{{ 'news.more' | t }}</a>
    </article>
  `,
})
export class NewsCard {
  readonly item = input.required<NewsItem>();
}
