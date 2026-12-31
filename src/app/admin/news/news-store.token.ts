import { InjectionToken } from '@angular/core';
import { FirebaseNews } from '../firebase/firebase-news';
import { DemoNewsStore, NewsStore } from './news-store';

declare const ngDevMode: boolean | undefined;

/** التطوير المحلي: أخبار تجريبية في المتصفح. الإنتاج: Firestore. */
export const NEWS_STORE = new InjectionToken<NewsStore>('NEWS_STORE', {
  providedIn: 'root',
  factory: () => (typeof ngDevMode !== 'undefined' && ngDevMode ? new DemoNewsStore() : new FirebaseNews()),
});
