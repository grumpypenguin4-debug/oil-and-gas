import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DEPARTMENTS } from '../../core/content';
import { TranslatePipe } from '../../core/i18n';

@Component({
  selector: 'app-site-footer',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './site-footer.scss',
  template: `
    <footer id="contact" class="footer">
      <div class="footer__inner">
        <div class="footer__col footer__col--wide">
          <img class="footer__logo" src="assets/logo.png" width="146" height="96" [alt]="'brand.logoAlt' | t" />
          <h2>{{ 'footer.contactTitle' | t }}</h2>
          <p>
            {{ 'footer.address' | t }}<br />{{ 'footer.phone' | t }}<br />{{ 'footer.email' | t }}
          </p>
        </div>
        <div class="footer__col">
          <p class="footer__label">{{ 'footer.departmentsTitle' | t }}</p>
          <p>
            @for (d of departments; track d.id) {
              {{ d.name }}<br />
            }
          </p>
        </div>
      </div>
      <p class="footer__copy">{{ 'footer.copyright' | t }}</p>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly departments = DEPARTMENTS;
}
