import { vi } from 'vitest';
import { FirestoreNewsReader } from './news-reader';

const doc = (id: string, date: string) => ({
  document: { name: `projects/p/databases/(default)/documents/news/${id}`, fields: { title: { stringValue: id }, date: { stringValue: date } } },
});

describe('FirestoreNewsReader', () => {
  const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
  const respond = (body: unknown, status = 200) => fetchMock.mockImplementation(async () => new Response(JSON.stringify(body), { status }));

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('asks for published news only and returns them newest first', async () => {
    respond([doc('a', '2026-01-01'), doc('b', '2026-05-01')]);
    const list = await new FirestoreNewsReader().list();
    expect(list.map((n) => n.id)).toEqual(['b', 'a']);
    const filter = JSON.parse(String(fetchMock.mock.calls[0][1]?.body)).structuredQuery.where.fieldFilter;
    expect(filter).toEqual({ field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } });
  });

  it('understands the empty answer', async () => {
    respond([{ readTime: '2026-12-31T00:00:00Z' }]);
    expect(await new FirestoreNewsReader().list()).toEqual([]);
  });

  it('keeps the list until it is cleared, but never keeps a failure', async () => {
    const reader = new FirestoreNewsReader();
    respond({}, 500);
    await expect(reader.list()).rejects.toThrow('500');
    respond([doc('a', '2026-01-01')]);
    await reader.list();
    await reader.list();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    reader.clear();
    await reader.list();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('treats a hidden or missing item as not found, and other failures as errors', async () => {
    const reader = new FirestoreNewsReader();
    respond({}, 403);
    expect(await reader.get('x')).toBeNull();
    respond({}, 503);
    await expect(reader.get('x')).rejects.toThrow('503');
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/news\/x$/);
  });
});
