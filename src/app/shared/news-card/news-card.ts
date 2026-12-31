import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n';
import { NewsSummary, formatNewsDate } from '../../core/news/news';

@Component({
  selector: 'app-news-card',
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './news-card.scss',
  template: `
    <article class="card">
      <p class="card__date">{{ date() }}</p>
      <h3>{{ item().title }}</h3>
      <a class="link-more" [routerLink]="['/news', item().id]" [attr.aria-label]="('news.more' | t) + ': ' + item().title">{{ 'news.more' | t }}</a>
    </article>
  `,
})
export class NewsCard {
  readonly item = input.required<NewsSummary>();
  protected readonly date = computed(() => formatNewsDate(this.item().date));
}
