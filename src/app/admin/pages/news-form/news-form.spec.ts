import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { today } from '../../../core/news/news';
import { FakeNewsStore } from '../../news/news-store.testing';
import { NEWS_STORE } from '../../news/news-store.token';
import { AdminNews } from '../news/admin-news';
import { AdminNewsForm } from './news-form';

describe('AdminNewsForm', () => {
  let harness: RouterTestingHarness;
  let store: FakeNewsStore;
  let el: HTMLElement;

  async function open(url: string) {
    store = new FakeNewsStore([{ id: 'a', title: 'قديم', date: '2026-01-02', body: 'نص قديم', published: true, createdAt: 0 }]);
    const canDeactivate = [(f: AdminNewsForm) => f.canLeave()];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'admin', component: AdminNews },
          { path: 'admin/news/new', component: AdminNewsForm, canDeactivate },
          { path: 'admin/news/:id', component: AdminNewsForm, canDeactivate },
        ]),
        { provide: NEWS_STORE, useValue: store },
      ],
    });
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, AdminNewsForm);
    await settle();
    el = harness.routeNativeElement as HTMLElement;
  }

  async function settle() {
    await new Promise((r) => setTimeout(r, 0));
    await harness.fixture.whenStable();
  }

  const field = (id: string) => el.querySelector<HTMLInputElement>(`#${id}`)!;

  function fill(id: string, value: string) {
    field(id).value = value;
    field(id).dispatchEvent(new Event('input'));
  }

  async function submit() {
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await settle();
  }

  afterEach(() => vi.restoreAllMocks());

  it('starts a new item with today and hidden, and refuses to save it empty', async () => {
    await open('/admin/news/new');
    expect(field('date').value).toBe(today());
    expect(el.querySelector<HTMLInputElement>('[name="published"]')!.checked).toBe(false);
    fill('date', '');
    await submit();
    for (const id of ['title-error', 'date-error', 'body-error']) expect(el.querySelector(`#${id}`), id).toBeTruthy();
    expect(store.items).toHaveLength(1);
  });

  it('saves a new item trimmed and returns to the list with a message', async () => {
    await open('/admin/news/new');
    fill('title', '  خبر جديد ');
    fill('date', '2026-12-31');
    fill('body', 'فقرة\nفقرة ثانية\n');
    await submit();
    expect(store.items[1]).toMatchObject({ title: 'خبر جديد', date: '2026-12-31', body: 'فقرة\nفقرة ثانية', published: false });
    expect(TestBed.inject(Router).url).toBe('/admin');
    expect(harness.routeNativeElement?.querySelector('[role="status"]')?.textContent).toContain('أُضيف الخبر');
  });

  it('loads an existing item and saves the changes', async () => {
    await open('/admin/news/a');
    expect(field('title').value).toBe('قديم');
    fill('title', 'معدّل');
    await submit();
    expect(store.items).toHaveLength(1);
    expect(store.items[0]).toMatchObject({ title: 'معدّل', body: 'نص قديم', published: true });
  });

  it('says so when the item does not exist', async () => {
    await open('/admin/news/none');
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('غير موجود');
    expect(el.querySelector('form')).toBeNull();
  });

  it('keeps the text on screen when saving fails', async () => {
    await open('/admin/news/a');
    fill('body', 'نص طويل');
    store.failWith = 'network';
    await submit();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('تعذّر الاتصال');
    expect(field('body').value).toBe('نص طويل');
  });

  it('asks before leaving unsaved changes, and only then', async () => {
    await open('/admin/news/a');
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    fill('title', 'تغيير');
    await harness.navigateByUrl('/admin');
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(TestBed.inject(Router).url).toBe('/admin/news/a');
    fill('title', 'قديم');
    await harness.navigateByUrl('/admin');
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(TestBed.inject(Router).url).toBe('/admin');
  });
});
