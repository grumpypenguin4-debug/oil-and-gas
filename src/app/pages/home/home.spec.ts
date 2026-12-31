import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NewsSummary } from '../../core/news/news';
import { NEWS_READER } from '../../core/news/news-reader';
import { Home } from './home';

describe('Home', () => {
  async function create(list: () => Promise<NewsSummary[]>) {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([]), { provide: NEWS_READER, useValue: { list } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the four departments and the latest three news items', async () => {
    const items = ['a', 'b', 'c', 'd'].map((id) => ({ id, title: id, date: '2026-12-31', createdAt: 0 }));
    const el = await create(async () => items);
    expect(el.querySelectorAll('app-department-card').length).toBe(4);
    expect(el.querySelectorAll('app-news-card').length).toBe(3);
    expect(el.querySelector('h1')?.textContent).toContain('قطاع الطاقة');
  });

  it('hides the news section when nothing is published or the read fails', async () => {
    expect((await create(async () => [])).querySelector('#news')).toBeNull();
    TestBed.resetTestingModule();
    expect((await create(() => Promise.reject(new Error('offline')))).querySelector('#news')).toBeNull();
  });
});
