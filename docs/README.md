# موقع معهد الزاوية العالي لعلوم وتقنيات النفط والغاز

> **اقرأ هذا الملف كاملاً قبل أي تعديل، في كل طلب، بدون استثناء.**
> ثم اقرأ [02-handoff/HANDOFF.md](02-handoff/HANDOFF.md) لتعرف الخطوة التالية بالضبط.

## 1. ما هو المشروع
- المستودع: https://github.com/grumpypenguin4-debug/oil-and-gas (الفرع `main`)

موقع تعريفي (Landing site) رسمي للمعهد، مبني بـ **Angular**، عربي **RTL** افتراضياً، مع تجهيز لدعم الإنجليزية لاحقاً.
المشروع حقيقي وجاد: لا اختصارات على حساب الجودة.

- الأقسام الأربعة: **الهندسة الكيميائية**، **الهندسة النفطية**، **الهندسة البيئية**، **تقنية المعلومات**.
- المناهج الدراسية: **مؤجلة** حتى يطلبها مسؤول المشروع صراحة. لا تبنِ أي شيء لها الآن.
- التصميم: سيُرسل مسؤول المشروع ملف التصميم. حتى وصوله لا نبني واجهات نهائية.
- الموعد النهائي: **24 ديسمبر 2026** (أسبوع قبل نهاية الشهر). الخطة: [01-plan/PLAN.md](01-plan/PLAN.md).
- كل شيء يجب أن يبقى **مجانياً** حتى النشر (استضافة، نماذج، تحليلات).

## 2. القواعد الذهبية (إلزامية)
1. **اسحب آخر نسخة دائماً قبل العمل**: `git pull --rebase origin main`. يعمل مطوّر آخر على نفس الفرع `main`.
2. **ملفات `.md` كلها داخل `docs/` فقط**، باستثناء وحيد: `CLAUDE.md` في الجذر، وهو مؤشر إلى هذا الملف فقط (يتحقق منها سكربت الاختبار).
3. **رسائل commit قصيرة جداً** (3 إلى 6 كلمات، بالإنجليزية، صيغة الأمر): مثال `add department pages`.
4. **لا ذكر لأي أداة توليد أو مساعد آلي** في أي commit أو ملف أو PR أو تعليق كود. لا أسطر توقيع مشترك.
5. **كل تسليم = ملف patch مرقّم** بعنوان قصير جداً. التفاصيل: [03-guides/CONVENTIONS.md](03-guides/CONVENTIONS.md).
6. **لا ميزة جديدة بدون موافقة مسؤول المشروع.** الميزات المعتمدة فقط في [05-decisions/DECISIONS.md](05-decisions/DECISIONS.md).
7. **شغّل `node scripts/test-all.mjs` قبل كل commit**، ويجب أن ينجح.
8. **حدّث `HANDOFF.md` في نهاية كل جلسة عمل** (ماذا تم، ماذا بعده، ما المعلّق).
9. قبل أي عمل على الواجهة اقرأ مهارة التصميم: [skills/frontend-design/SKILL.md](skills/frontend-design/SKILL.md).

## 3. خريطة الوثائق
| الملف | متى تقرأه |
|---|---|
| [README.md](README.md) | دائماً، أولاً |
| [02-handoff/HANDOFF.md](02-handoff/HANDOFF.md) | دائماً، ثانياً: الحالة الحالية والخطوة التالية |
| [01-plan/PLAN.md](01-plan/PLAN.md) | لمعرفة المرحلة والجدول الزمني |
| [04-quality/QUALITY-ESSENTIALS.md](04-quality/QUALITY-ESSENTIALS.md) | أساسيات الجودة المقترحة (تنتظر الاعتماد) |
| [05-decisions/DECISIONS.md](05-decisions/DECISIONS.md) | القرارات المعتمدة والأسئلة المفتوحة |
| [03-guides/RUN.md](03-guides/RUN.md) | خطوات التشغيل والبناء والنشر |
| [03-guides/TESTING.md](03-guides/TESTING.md) | الاختبارات وكيف تضيف اختباراً |
| [03-guides/CONVENTIONS.md](03-guides/CONVENTIONS.md) | Git، الـ patch، التسمية، أسلوب الكود |
| [02-handoff/PATCHES.md](02-handoff/PATCHES.md) | سجل الـ patches المرقّمة |
| [skills/frontend-design/SKILL.md](skills/frontend-design/SKILL.md) | قبل أي عمل تصميم |

## 4. التقنيات (Stack)
| الجزء | الاختيار | السبب |
|---|---|---|
| الإطار | Angular 22.x (standalone components + signals) | آخر إصدار مستقر |
| العرض | Prerender / SSG عبر `@angular/ssr` | سرعة + SEO + استضافة ثابتة مجانية |
| التنسيق | SCSS + CSS logical properties (`margin-inline-start`...) | RTL/LTR بدون تكرار |
| الخطوط | خط عربي مستضاف ذاتياً (يُحدد مع ملف التصميم) | لا اعتماد على CDN خارجي |
| الترجمة | ملفات JSON + خدمة ترجمة بسيطة، `ar` افتراضي | إضافة `en` لاحقاً بدون إعادة بناء |
| المحتوى | ملفات JSON داخل `src/content/` (القرار النهائي في قائمة الانتظار W2) | تعديل بدون لمس الكود |
| اختبار الوحدات | Vitest (افتراضي Angular الحديث) | سريع |
| اختبار E2E | Playwright | يغطي RTL والجوال |
| الجودة | ESLint + Prettier + Lighthouse CI | معايير ثابتة |
| CI | GitHub Actions (مجاني للمستودعات) | يشغّل `test-all` على كل push |
| الاستضافة | في قائمة الانتظار (W1)، المقترح Cloudflare Pages | مجاني، سريع، SSL |

## 5. هيكل المجلدات (المستهدف)
```
/
├── CLAUDE.md                  ← مؤشر فقط إلى docs/README.md (الاستثناء الوحيد)
├── docs/                      ← كل ملفات .md هنا فقط
│   ├── README.md              ← هذا الملف
│   ├── 01-plan/               ← الخطة والجدول
│   ├── 02-handoff/            ← الحالة الحالية + سجل patches
│   ├── 03-guides/             ← التشغيل، الاختبار، الأعراف
│   ├── 04-quality/            ← أساسيات الجودة
│   ├── 05-decisions/          ← القرارات المعتمدة
│   └── skills/frontend-design ← مهارة التصميم
├── scripts/
│   ├── test-all.mjs           ← يشغّل كل الاختبارات
│   └── make-patch.mjs         ← ينشئ patch مرقّم من آخر commit
├── src/                       ← (يُنشأ في المرحلة 1)
│   ├── app/
│   │   ├── core/              ← خدمات عامة: i18n، SEO، config
│   │   ├── shared/            ← مكونات مشتركة: header، footer، card، button
│   │   ├── layout/            ← الهيكل العام للصفحات
│   │   └── pages/             ← صفحة لكل مسار
│   │       ├── home/
│   │       ├── about/
│   │       ├── departments/   ← قائمة + صفحة قسم ديناميكية (:slug)
│   │       ├── admission/
│   │       ├── news/
│   │       ├── quality/
│   │       ├── contact/
│   │       └── not-found/
│   ├── content/ar/            ← محتوى عربي JSON (departments.json, news.json ...)
│   ├── content/en/            ← لاحقاً
│   ├── i18n/                  ← نصوص الواجهة ar.json / en.json
│   ├── assets/                ← صور، خطوط، أيقونات
│   └── styles/                ← tokens.scss، rtl، typography
├── e2e/                       ← اختبارات Playwright
└── public/                    ← robots.txt، favicon، sitemap
```
> ملاحظة: الأسماء أعلاه هي المرجع. إن تغيّر الهيكل فعلياً، حدّث هذا القسم في نفس الـ commit.

## 6. أوامر سريعة
```bash
git pull --rebase origin main     # دائماً أولاً
npm ci                            # تثبيت
npm start                         # تشغيل محلي http://localhost:4200
node scripts/test-all.mjs         # كل الاختبارات
npm run build                     # بناء النشر
node scripts/make-patch.mjs       # patch مرقّم من آخر commit
```
التفاصيل الكاملة في [03-guides/RUN.md](03-guides/RUN.md).
