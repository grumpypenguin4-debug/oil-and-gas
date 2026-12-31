import { NewsDraft, NewsError, NewsErrorCode, NewsRecord, NewsStore } from './news-store';

/** بديل للاختبارات فقط (لا يُستورد من كود التطبيق). */
export class FakeNewsStore implements NewsStore {
  failWith: NewsErrorCode | null = null;

  constructor(public items: NewsRecord[] = []) {}

  private check(): void {
    if (this.failWith) throw new NewsError(this.failWith);
  }

  async list(): Promise<NewsRecord[]> {
    this.check();
    return [...this.items];
  }

  async get(id: string): Promise<NewsRecord | null> {
    this.check();
    return this.items.find((n) => n.id === id) ?? null;
  }

  async create(draft: NewsDraft): Promise<string> {
    this.check();
    const id = `new-${this.items.length + 1}`;
    this.items = [...this.items, { ...draft, id, createdAt: 0 }];
    return id;
  }

  async update(id: string, changes: Partial<NewsDraft>): Promise<void> {
    this.check();
    this.items = this.items.map((n) => (n.id === id ? { ...n, ...changes } : n));
  }

  async remove(id: string): Promise<void> {
    this.check();
    this.items = this.items.filter((n) => n.id !== id);
  }
}
