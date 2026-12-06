import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './site-header.scss',
  template: `
    <header class="header">
      <a class="brand" routerLink="/" [attr.aria-label]="'brand.home' | t">
        <span class="brand__logo" role="img" [attr.aria-label]="'brand.logoLabel' | t">{{
          'brand.logo' | t
        }}</span>
        <span>{{ 'brand.line1' | t }}<br />{{ 'brand.line2' | t }}</span>
      </a>
      <nav class="nav" [attr.aria-label]="'nav.label' | t">
        <a routerLink="/" fragment="about">{{ 'nav.about' | t }}</a>
        <a routerLink="/" fragment="departments">{{ 'nav.departments' | t }}</a>
        <a routerLink="/" fragment="admission">{{ 'nav.admission' | t }}</a>
        <a routerLink="/" fragment="news">{{ 'nav.news' | t }}</a>
        <a routerLink="/" fragment="contact">{{ 'nav.contact' | t }}</a>
      </nav>
    </header>
  `,
})
export class SiteHeader {}
