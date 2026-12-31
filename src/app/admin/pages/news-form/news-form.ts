import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { isValidNewsDate } from '../../../core/news/news';
import { NEWS_READER } from '../../../core/news/news-reader';
import { AdminTranslatePipe, adminText } from '../../admin-i18n';
import { NEWS_LIMITS, NewsDraft, NewsErrorCode, newsErrorCode } from '../../news/news-store';
import { NEWS_STORE } from '../../news/news-store.token';

type TextField = 'title' | 'date' | 'body';

const FIELDS: readonly TextField[] = ['title', 'date', 'body'];

/** تاريخ اليوم بتوقيت الجهاز بصيغة YYYY-MM-DD. */
export function today(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** نموذج واحد لإضافة خبر (`/admin/news/new`) وتعديله (`/admin/news/:id`). */
@Component({
  selector: 'app-admin-news-form',
  imports: [RouterLink, AdminTranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../admin.scss', './news-form.scss'],
  templateUrl: './news-form.html',
  host: { '(window:beforeunload)': 'onUnload($event)' },
})
export class AdminNewsForm {
  private readonly store = inject(NEWS_STORE);
  private readonly siteNews = inject(NEWS_READER);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** null = خبر جديد */
  protected readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  protected readonly limits = NEWS_LIMITS;

  private saved: NewsDraft = { title: '', date: today(), body: '', published: false };
  protected readonly values = signal<NewsDraft>(this.saved);
  protected readonly ready = signal(!this.id);
  protected readonly saving = signal(false);
  protected readonly error = signal<NewsErrorCode | null>(null);
  /** الأخطاء تظهر بعد أول محاولة حفظ، ثم تختفي فور تصحيح الحقل */
  private readonly submitted = signal(false);
  protected readonly errors = computed<Record<TextField, string | null>>(() => {
    const show = this.submitted();
    const { title, date, body } = this.values();
    return {
      title: show && !title.trim() ? 'validation.required' : null,
      date: show && !isValidNewsDate(date) ? 'newsForm.dateInvalid' : null,
      body: show && !body.trim() ? 'validation.required' : null,
    };
  });

  constructor() {
    if (this.id) void this.load(this.id);
  }

  private async load(id: string): Promise<void> {
    try {
      const item = await this.store.get(id);
      if (!item) {
        this.error.set('not-found');
        return;
      }
      const { title, date, body, published } = item;
      this.saved = { title, date, body, published };
      this.values.set(this.saved);
      this.ready.set(true);
    } catch (e) {
      this.error.set(newsErrorCode(e));
    }
  }

  protected onInput(field: TextField, event: Event): void {
    const { value } = event.target as HTMLInputElement | HTMLTextAreaElement;
    this.values.update((v) => ({ ...v, [field]: value }));
  }

  protected onPublished(event: Event): void {
    const { checked } = event.target as HTMLInputElement;
    this.values.update((v) => ({ ...v, published: checked }));
  }

  protected async save(): Promise<void> {
    if (this.saving()) return;
    this.submitted.set(true);
    this.error.set(null);
    const firstInvalid = FIELDS.find((f) => this.errors()[f]);
    if (firstInvalid) {
      this.host.nativeElement.querySelector<HTMLElement>(`#${firstInvalid}`)?.focus();
      return;
    }
    this.saving.set(true);
    try {
      const values = this.values();
      const draft: NewsDraft = { ...values, title: values.title.trim(), body: values.body.trim() };
      if (this.id) await this.store.update(this.id, draft);
      else await this.store.create(draft);
      this.siteNews.clear();
      this.saved = values; // حُفظ، فلا سؤال عند الخروج
      await this.router.navigateByUrl('/admin', { state: { done: this.id ? 'updated' : 'created' } });
    } catch (e) {
      this.error.set(newsErrorCode(e));
    } finally {
      this.saving.set(false);
    }
  }

  private isDirty(): boolean {
    const v = this.values();
    return v.published !== this.saved.published || FIELDS.some((f) => v[f] !== this.saved[f]);
  }

  /** يستدعيه حارس الخروج في admin.routes.ts */
  canLeave(): boolean {
    return !this.isDirty() || window.confirm(adminText('newsForm.leave'));
  }

  protected onUnload(event: BeforeUnloadEvent): void {
    if (this.isDirty()) event.preventDefault();
  }
}
