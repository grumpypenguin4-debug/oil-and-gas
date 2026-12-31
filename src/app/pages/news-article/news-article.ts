import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe, translate } from '../../core/i18n';
import { NewsArticle, formatNewsDate, newsParagraphs } from '../../core/news/news';
import { NEWS_READER } from '../../core/news/news-reader';
import { usePageDescription } from '../../core/site';
import { PageHero } from '../../shared/page-hero/page-hero';

/** صفحة خبر واحد. تُرسم في المتصفح فقط لأن معرّفات الأخبار غير معروفة وقت البناء. */
@Component({
  selector: 'app-news-article',
  imports: [TranslatePipe, PageHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './news-article.scss',
  templateUrl: './news-article.html',
})
export class NewsArticlePage {
  private readonly reader = inject(NEWS_READER);
  private readonly title = inject(Title);
  private requested = '';

  protected readonly article = signal<NewsArticle | null>(null);
  protected readonly state = signal<'loading' | 'ready' | 'missing' | 'failed'>('loading');
  protected readonly date = computed(() => formatNewsDate(this.article()?.date ?? ''));
  protected readonly paragraphs = computed(() => newsParagraphs(this.article()?.body ?? ''));

  constructor() {
    usePageDescription(() => this.paragraphs()[0]?.slice(0, 160) ?? translate('newsPage.lead'));
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed())
      .subscribe((params) => void this.load(params.get('id') ?? ''));
  }

  private async load(id: string): Promise<void> {
    this.requested = id;
    this.article.set(null);
    this.state.set('loading');
    const result = await this.reader.get(id).catch(() => 'failed' as const);
    if (this.requested !== id) return; // انتقل الزائر إلى خبر آخر قبل وصول الجواب
    if (result === 'failed' || !result) {
      this.state.set(result ?? 'missing');
      return;
    }
    this.article.set(result);
    this.state.set('ready');
    this.title.setTitle(`${result.title} | معهد الزاوية العالي`);
  }
}
