import { formatNewsDate, isValidNewsDate, newsParagraphs, sortNews } from './news';

describe('news helpers', () => {
  it('formats dates in Arabic with Latin digits, and leaves an invalid value as it is', () => {
    expect(formatNewsDate('2026-12-31')).toBe('31 ديسمبر 2026');
    expect(formatNewsDate('غير معروف')).toBe('غير معروف');
  });

  it('accepts only real calendar dates', () => {
    expect(isValidNewsDate('2028-02-29')).toBe(true);
    for (const d of ['', '2026-02-29', '2026-13-01', '31/12/2026', '2026-1-1']) expect(isValidNewsDate(d), d).toBe(false);
  });

  it('sorts newest first, and items of the same day by creation time', () => {
    const n = (id: string, date: string, createdAt: number) => ({ id, title: id, date, createdAt });
    const sorted = sortNews([n('a', '2026-01-01', 9), n('b', '2026-03-01', 1), n('c', '2026-03-01', 2)]);
    expect(sorted.map((x) => x.id)).toEqual(['c', 'b', 'a']);
  });

  it('splits the text into paragraphs and drops empty lines', () => {
    expect(newsParagraphs('أول\n\n  ثانٍ \r\nثالث\n')).toEqual(['أول', 'ثانٍ', 'ثالث']);
  });
});
