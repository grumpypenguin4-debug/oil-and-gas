import { ChangeDetectionStrategy, Component, Injector, afterNextRender, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { formatNewsDate } from '../../../core/news/news';
import { NEWS_READER } from '../../../core/news/news-reader';
import { AdminTranslatePipe } from '../../admin-i18n';
import { downloadNews } from '../../news/news-export';
import { NewsErrorCode, NewsRecord, newsErrorCode } from '../../news/news-store';
import { NEWS_STORE } from '../../news/news-store.token';

/** قائمة الأخبار: نشر وإخفاء وحذف، وروابط الإضافة والتعديل. */
@Component({
  selector: 'app-admin-news',
  imports: [RouterLink, AdminTranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../admin.scss', './admin-news.scss'],
  templateUrl: './admin-news.html',
})
export class AdminNews {
  private readonly store = inject(NEWS_STORE);
  private readonly siteNews = inject(NEWS_READER);
  private readonly injector = inject(Injector);

  /** null = لم تُحمَّل بعد */
  protected readonly items = signal<NewsRecord[] | null>(null);
  protected readonly error = signal<NewsErrorCode | null>(null);
  protected readonly busy = signal(false);
  protected readonly confirming = signal<string | null>(null);
  /** رسالة آخر عملية ناجحة، ومنها الحفظ القادم من صفحة النموذج */
  protected readonly done = signal<string | null>(inject(Router).currentNavigation()?.extras.state?.['done'] ?? null);
  protected readonly formatDate = formatNewsDate;

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.error.set(null);
    try {
      this.items.set(await this.store.list());
    } catch (e) {
      this.error.set(newsErrorCode(e));
    }
  }

  protected async toggle(item: NewsRecord): Promise<void> {
    const published = !item.published;
    await this.run(published ? 'published' : 'hidden', async () => {
      await this.store.update(item.id, { published });
      this.items.update((list) => list?.map((n) => (n.id === item.id ? { ...n, published } : n)) ?? null);
    });
  }

  protected askRemove(item: NewsRecord): void {
    this.confirming.set(item.id);
    this.focus(`cancel-${item.id}`);
  }

  protected cancelRemove(item: NewsRecord): void {
    this.confirming.set(null);
    this.focus(`remove-${item.id}`);
  }

  protected async remove(item: NewsRecord): Promise<void> {
    await this.run('removed', async () => {
      await this.store.remove(item.id);
      this.items.update((list) => list?.filter((n) => n.id !== item.id) ?? null);
      this.confirming.set(null);
      this.focus('news-status'); // الصف اختفى، فلا يضيع التركيز
    });
  }

  /** نسخة احتياطية: كل الأخبار المعروضة (المنشورة والمخفية) في ملف. */
  protected export(): void {
    downloadNews(this.items() ?? []);
    this.done.set('exported');
  }

  private async run(done: string, action: () => Promise<void>): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set(null);
    this.done.set(null);
    try {
      await action();
      this.siteNews.clear(); // «عرض الموقع» يعرض التغيير فوراً
      this.done.set(done);
    } catch (e) {
      this.error.set(newsErrorCode(e));
    } finally {
      this.busy.set(false);
    }
  }

  private focus(id: string): void {
    afterNextRender(() => document.getElementById(id)?.focus(), { injector: this.injector });
  }
}
