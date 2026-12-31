import { DemoNewsStore } from './news-store';

describe('DemoNewsStore', () => {
  beforeEach(() => localStorage.clear());

  it('creates, lists newest first, updates, and removes', async () => {
    const store = new DemoNewsStore();
    const old = await store.create({ title: 'قديم', date: '2026-01-01', body: 'نص', published: true });
    const recent = await store.create({ title: 'جديد', date: '2026-02-01', body: 'نص', published: false });
    expect((await store.list()).map((n) => n.id)).toEqual([recent, old]);

    await store.update(recent, { published: true });
    expect(await store.get(recent)).toMatchObject({ title: 'جديد', published: true });

    await store.remove(old);
    expect(await store.get(old)).toBeNull();
    expect(await new DemoNewsStore().list()).toHaveLength(1); // تبقى بعد إعادة التحميل
  });

  it('reports a missing item on update, and survives corrupted storage', async () => {
    const store = new DemoNewsStore();
    await expect(store.update('none', { title: 'x' })).rejects.toMatchObject({ code: 'not-found' });
    localStorage.setItem('demo-news', '{broken');
    expect(await store.list()).toEqual([]);
  });
});
