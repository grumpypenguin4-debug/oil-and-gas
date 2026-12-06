import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    section { padding: 96px var(--gutter); max-width: var(--page-max); margin-inline: auto; }
    h1 { margin: 0 0 16px; font-size: 44px; }
    p { margin: 0 0 28px; font-size: 18px; color: var(--text-2); }
  `,
  template: `
    <section>
      <h1>{{ 'notFound.title' | t }}</h1>
      <p>{{ 'notFound.text' | t }}</p>
      <a class="btn btn--dark" routerLink="/">{{ 'notFound.back' | t }}</a>
    </section>
  `,
})
export class NotFound {}
