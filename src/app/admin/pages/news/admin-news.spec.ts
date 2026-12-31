import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NewsRecord } from '../../news/news-store';
import { FakeNewsStore } from '../../news/news-store.testing';
import { NEWS_STORE } from '../../news/news-store.token';
import { AdminNews } from './admin-news';

const item = (id: string, published: boolean): NewsRecord => ({
  id,
  title: `خبر ${id}`,
  date: '2026-12-31',
  body: 'نص',
  published,
  createdAt: 0,
});

describe('AdminNews', () => {
  let harness: RouterTestingHarness;
  let el: HTMLElement;

  async function open(store: FakeNewsStore) {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'admin', component: AdminNews }]), { provide: NEWS_STORE, useValue: store }],
    });
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin', AdminNews);
    el = harness.routeNativeElement as HTMLElement;
    await settle();
  }

  async function settle() {
    await new Promise((r) => setTimeout(r, 0));
    await harness.fixture.whenStable();
  }

  async function click(name: string) {
    const button = Array.from(el.querySelectorAll('button')).find((b) => (b.getAttribute('aria-label') ?? b.textContent)?.trim() === name);
    expect(button, name).toBeTruthy();
    button!.click();
    await settle();
  }

  it('lists items with their date and state', async () => {
    await open(new FakeNewsStore([item('a', true), item('b', false)]));
    const rows = Array.from(el.querySelectorAll('.row')).map((r) => r.textContent);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain('31 ديسمبر 2026');
    expect(rows[0]).toContain('منشور');
    expect(rows[1]).toContain('مخفي');
  });

  it('publishes and hides an item', async () => {
    const store = new FakeNewsStore([item('a', false)]);
    await open(store);
    await click('نشر: خبر a');
    expect(store.items[0].published).toBe(true);
    expect(el.querySelector('[role="status"]')?.textContent).toContain('نُشر الخبر');
    await click('إخفاء: خبر a');
    expect(store.items[0].published).toBe(false);
  });

  it('deletes only after confirmation', async () => {
    const store = new FakeNewsStore([item('a', true), item('b', true)]);
    await open(store);
    await click('حذف: خبر a');
    await click('إلغاء');
    expect(store.items).toHaveLength(2);
    await click('حذف: خبر a');
    await click('نعم، احذف');
    expect(store.items.map((n) => n.id)).toEqual(['b']);
    expect(el.querySelectorAll('.row')).toHaveLength(1);
  });

  it('keeps the item and explains the problem when the database refuses', async () => {
    const store = new FakeNewsStore([item('a', false)]);
    await open(store);
    store.failWith = 'forbidden';
    await click('نشر: خبر a');
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('قواعد Firestore');
    expect(el.querySelector('.state')?.textContent).toContain('مخفي');
  });

  it('offers a retry when loading fails', async () => {
    const store = new FakeNewsStore();
    store.failWith = 'network';
    await open(store);
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('تعذّر الاتصال');
    store.failWith = null;
    await click('إعادة المحاولة');
    expect(el.querySelector('[role="alert"]')).toBeNull();
    expect(el.textContent).toContain('لا توجد أخبار بعد');
  });
});
