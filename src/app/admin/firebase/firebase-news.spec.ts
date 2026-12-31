import { mapFirestoreError } from './firebase-news';

// القراءة والكتابة نفسها تُختبر في e2e/admin-news.spec.ts بمكتبة Firestore الحقيقية وخادم وهمي.
describe('mapFirestoreError', () => {
  it('maps Firestore codes to messages the panel can show', () => {
    const cases = {
      'permission-denied': 'forbidden',
      unauthenticated: 'signed-out',
      unavailable: 'network',
      unknown: 'network',
      'not-found': 'not-found',
      'resource-exhausted': 'quota',
      internal: 'unknown',
    };
    for (const [code, expected] of Object.entries(cases)) expect(mapFirestoreError({ code }), code).toBe(expected);
  });

  it('treats a library that failed to load as a network problem', () => {
    expect(mapFirestoreError(new TypeError('Failed to fetch dynamically imported module'))).toBe('network');
    expect(mapFirestoreError(undefined)).toBe('unknown');
  });
});
