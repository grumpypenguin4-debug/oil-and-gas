import { ChangeDetectionStrategy, Component, afterNextRender, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ADMISSION, DEPARTMENTS } from '../../core/content';
import { TranslatePipe } from '../../core/i18n';
import { NewsSummary } from '../../core/news/news';
import { NEWS_READER } from '../../core/news/news-reader';
import { useOrganizationData } from '../../core/organization';
import { DepartmentCard } from '../../shared/department-card/department-card';
import { NewsCard } from '../../shared/news-card/news-card';

@Component({
  selector: 'app-home',
  imports: [RouterLink, TranslatePipe, DepartmentCard, NewsCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {
  protected readonly departments = DEPARTMENTS;
  protected readonly admissionDocs = ADMISSION.documents;
  /** آخر ثلاثة أخبار منشورة. القسم مخفي ما دامت فارغة. */
  protected readonly news = signal<readonly NewsSummary[]>([]);

  constructor() {
    useOrganizationData();
    const reader = inject(NEWS_READER);
    afterNextRender(() => {
      reader.list().then(
        (list) => this.news.set(list.slice(0, 3)),
        () => undefined, // تعذّرت القراءة: تبقى الرئيسية بلا قسم الأخبار، وصفحة الأخبار تشرح السبب
      );
    });
  }
}
