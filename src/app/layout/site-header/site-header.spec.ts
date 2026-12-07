import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  it('shows the official logo with alt text and five nav links', async () => {
    await TestBed.configureTestingModule({
      imports: [SiteHeader],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const logo = el.querySelector('img.brand__logo');
    expect(logo?.getAttribute('src')).toBe('assets/logo.png');
    expect(logo?.getAttribute('alt')).toBe('شعار معهد الزاوية العالي');
    expect(el.querySelectorAll('nav a').length).toBe(5);
  });
});
