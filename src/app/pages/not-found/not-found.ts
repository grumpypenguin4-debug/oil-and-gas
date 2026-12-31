import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n';
import { useNoIndex } from '../../core/site';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    section { padding: 96px var(--gutter); max-width: var(--page-max); margin-inline: auto; }
    h1 { margin: 0 0 16px; font-size: 44px; }
    p { margin: 0 0 28px; font-size: 18px; color: var(--text-2); }
    nav { display: flex; flex-wrap: wrap; gap: 8px 24px; margin-block-start: 28px; }
  `,
  template: `
    <section>
      <h1>{{ 'notFound.title' | t }}</h1>
      <p>{{ 'notFound.text' | t }}</p>
      <a class="btn btn--dark" routerLink="/">{{ 'notFound.back' | t }}</a>
      <nav [attr.aria-label]="'notFound.links' | t">
        <a class="link-more" routerLink="/" fragment="departments">{{ 'nav.departments' | t }}</a>
        <a class="link-more" routerLink="/admission">{{ 'nav.admission' | t }}</a>
        <a class="link-more" routerLink="/news">{{ 'nav.news' | t }}</a>
        <a class="link-more" routerLink="/contact">{{ 'nav.contact' | t }}</a>
      </nav>
    </section>
  `,
})
export class NotFound {
  constructor() {
    useNoIndex();
  }
}
