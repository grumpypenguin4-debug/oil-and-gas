import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { PageHead, PageTitleStrategy } from './page-head';

@Component({ template: 'page' })
class Dummy {}

const attr = (selector: string, name: string) => document.head.querySelector(selector)?.getAttribute(name);

describe('PageHead', () => {
  beforeEach(() => document.head.querySelector('link[rel="canonical"]')?.remove());

  it('keeps the share title equal to the page title on navigation', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'a', title: 'صفحة أ', component: Dummy }]),
        { provide: TitleStrategy, useExisting: PageTitleStrategy },
      ],
    });
    await TestBed.inject(Router).navigateByUrl('/a');
    expect(document.title).toBe('صفحة أ');
    expect(attr('meta[property="og:title"]', 'content')).toBe('صفحة أ');
  });

  it('writes one canonical link, and none while the address is unknown', () => {
    const head = TestBed.inject(PageHead);
    head.setUrl('');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    head.setUrl('https://example.edu.ly/a/');
    head.setUrl('https://example.edu.ly/b/');
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    expect(attr('link[rel="canonical"]', 'href')).toBe('https://example.edu.ly/b/');
    expect(attr('meta[property="og:url"]', 'content')).toBe('https://example.edu.ly/b/');
  });
});
