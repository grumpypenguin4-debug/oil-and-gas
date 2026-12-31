import { ChangeDetectionStrategy, Component, afterNextRender, inject, signal } from '@angular/core';
import { TranslatePipe, translate } from '../../core/i18n';
import { NewsSummary } from '../../core/news/news';
import { NEWS_READER } from '../../core/news/news-reader';
import { usePageDescription } from '../../core/site';
import { NewsCard } from '../../shared/news-card/news-card';
import { PageHero } from '../../shared/page-hero/page-hero';

@Component({
  selector: 'app-news-page',
  imports: [TranslatePipe, PageHero, NewsCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './news.scss',
  templateUrl: './news.html',
})
export class NewsPage {
  private readonly reader = inject(NEWS_READER);
  /** null = لم تُحمَّل بعد */
  protected readonly news = signal<readonly NewsSummary[] | null>(null);
  protected readonly failed = signal(false);

  constructor() {
    usePageDescription(() => translate('newsPage.lead'));
    // في المتصفح فقط: الصفحة تُولَّد مسبقاً والأخبار تُقرأ عند فتحها
    afterNextRender(() => void this.load());
  }

  protected async load(): Promise<void> {
    this.failed.set(false);
    try {
      this.news.set(await this.reader.list());
    } catch {
      this.failed.set(true);
    }
  }
}
