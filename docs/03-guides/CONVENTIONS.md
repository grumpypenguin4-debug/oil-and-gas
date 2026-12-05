# الأعراف: Git، الـ patch، الكود

## Git
- فرع واحد: `main`. مطوّر آخر يعمل عليه أيضاً.
- قبل البدء وقبل كل commit: `git pull --rebase origin main`.
- commit صغير لكل مهمة واحدة. لا تجمع مهام غير مترابطة.
- **ممنوع**: `git push --force`، إعادة كتابة تاريخ منشور، حذف عمل الطرف الآخر.

### رسالة الـ commit
- بالإنجليزية، صيغة الأمر، أحرف صغيرة، 3 إلى 6 كلمات، بدون نقطة في النهاية.
- سطر واحد فقط. بدون وصف طويل، وبدون أي أسطر توقيع مشترك.
- أمثلة صحيحة: `add header component`, `fix rtl menu`, `add departments content`
- أمثلة خاطئة: `Updated stuff.`, `feat: implemented the new header component with mobile menu and tests`

## ملفات الـ patch
- كل commit يُسلَّم كملف patch: `node scripts/make-patch.mjs`
- الاسم: `NNNN-title.patch` حيث `NNNN` رقم متسلسل ثابت (0001، 0002، ...) والعنوان مشتق من رسالة الـ commit.
- الرقم التالي = أكبر رقم في `docs/02-handoff/PATCHES.md` + 1. لا يُعاد استخدام رقم أبداً.
- السكربت يضيف سطراً إلى `PATCHES.md` تلقائياً. أضف هذا التعديل إلى الـ commit التالي.
- مجلد `patches/` وكل ملفات `*.patch` في `.gitignore`: لا تُرفع إلى GitHub أبداً.
- التطبيق: `node scripts/apply-patches.mjs` (يرفض الأرقام المفقودة أو غير المتسلسلة).

## الخصوصية والصياغة
- لا تذكر في أي مكان (كود، تعليقات، وثائق، commits، PRs) أن العمل تم بأداة توليد أو مساعد آلي.
- يتحقق `test-all.mjs` من ذلك تلقائياً.

## الكود (Angular)
- Standalone components فقط، و `signals` للحالة، و `inject()` بدل constructor injection.
- `ChangeDetectionStrategy.OnPush` لكل مكون.
- التحكم بالقوالب بالصيغة الحديثة: `@if`, `@for`, `@switch`.
- أسماء الملفات: `kebab-case`. الأصناف: `PascalCase`. المتغيرات: `camelCase`.
- **لا نصوص عربية ثابتة في القوالب**: كل نص واجهة من `src/i18n/ar.json`، وكل محتوى من `src/content/ar/*.json`.
- **RTL**: استخدم الخصائص المنطقية فقط: `margin-inline-start` بدل `margin-left`، `inset-inline-end` بدل `right`، `text-align: start`.
- الألوان والمسافات والخطوط من `tokens.scss` فقط، لا قيم ثابتة في المكونات.
- كل صورة: `NgOptimizedImage` مع `width`/`height` و `alt` عربي وصفي.

## الوثائق
- كل ملف `.md` داخل `docs/` فقط، في المجلد المناسب حسب الترقيم. الاستثناء الوحيد: `CLAUDE.md` في الجذر (مؤشر، لا يُضاف إليه محتوى).
- إن غيّرت هيكلاً أو أمراً، حدّث الوثيقة المعنية في نفس الـ commit.
