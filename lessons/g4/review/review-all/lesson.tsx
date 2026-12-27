import { ReviewSummary, SlideHead, defineLesson, endSlide, reviewSlides } from '@engine';
import { CH1, CH2, CH3, CH4, CH5, CH6 } from './lessons';

export default defineLesson({
  meta: {
    id: 'g4-review-all',
    design: 'v2',
    look: 'book',
    code: '١–٦',
    title: 'مراجعةُ جميعِ الدروسِ',
    shortTitle: 'مراجعة جميع الدروس',
    subject: 'الرياضيات',
    grade: 'الصف الرابع الابتدائي',
    chapter: 'المراجعة الشاملة',
    source: 'الفصول ١–٦، ص ١٣–١٩٤',
    minutes: 270,
    idea: 'أُراجعُ ما تعلَّمتُهُ في جميعِ الدروسِ.',
    bookQuestions: 0,
  },
  sectionNames: { engage: 'الفصل الأول', explore: 'الفصل الثاني', explain: 'الفصل الثالث', elab: 'الفصل الرابع', check: 'الفصل الخامس', practice: 'الفصل السادس' },
  sectionDesc: { engage: 'القيمة المنزلية', explore: 'الجمع والطرح', explain: 'البيانات والاحتمال', elab: 'الأنماط والجبر', check: 'الضرب في رقم واحد', practice: 'الضرب في رقمين', close: 'ملخص الفصول' },
  slides: [
    ...reviewSlides([
      { sec: 'engage', name: 'القيمةُ المنزليَّةُ', lessons: CH1 },
      { sec: 'explore', name: 'الجمعُ والطَّرحُ', lessons: CH2 },
      { sec: 'explain', name: 'تنظيمُ البياناتِ وعرضُها وتفسيرُها', lessons: CH3 },
      { sec: 'elab', name: 'الأنماطُ والجبرُ', lessons: CH4 },
      { sec: 'check', name: 'الضَّربُ في عددٍ منْ رقمٍ واحدٍ', lessons: CH5 },
      { sec: 'practice', name: 'الضَّربُ في عددٍ منْ رقمينِ', lessons: CH6 },
    ], 'تَأكَّدْ'),
    {
      sec: 'close', min: 3,
      notes: 'ملخص الفصول الستة. اطلب من كل طالب أن يعطي مثالًا على سطر واحد.',
      content: (
        <>
          <SlideHead tag="أهمّ الأفكار" kind="rule">ملخَّصُ الفصولِ</SlideHead>
          <ReviewSummary
            items={[
              { name: 'القيمةُ المنزليَّةُ', lines: ['كلُّ ثلاثةِ أرقامٍ دورةٌ', 'أقارنُ منْ أكبرِ منزلةٍ', 'أقرِّبُ: ٥ أوْ أكثرُ أضيفُ ١'] },
              { name: 'الجمعُ والطَّرحُ', lines: ['أبدأُ منَ الآحادِ', 'أعيدُ التجميعَ عندَ الحاجةِ', 'أتحقَّقُ بالتقديرِ'] },
              { name: 'تنظيمُ البياناتِ', lines: ['جدولٌ، أعمدةٌ، خطوطٌ، قطاعاتٌ', 'أقرأُ العنوانَ أوَّلًا', 'الاحتمالُ: كمْ منْ كمْ'] },
              { name: 'الأنماطُ والجبرُ', lines: ['الجملةُ العدديَّةُ فيها إشارةُ =', 'أجدُ القاعدةَ منْ كلِّ الصفوفِ', 'أطبِّقُ القاعدةَ على المُدخلةِ'] },
              { name: 'الضَّربُ في رقمٍ', lines: ['أضربُ الآحادَ أوَّلًا', 'أضيفُ العددَ المرفوعَ', 'أقدِّرُ لأتحقَّقَ'] },
              { name: 'الضَّربُ في رقمينِ', lines: ['أضربُ في الآحادِ', 'ثمَّ أضربُ في العشراتِ', 'ثمَّ أجمعُ الناتجينِ'] },
            ]}
          />
        </>
      ),
    },
    endSlide,
  ],
});
