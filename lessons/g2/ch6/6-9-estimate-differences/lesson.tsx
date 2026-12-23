import {
  BookCloud, BookFill, BookLabel, BookLine, BookReady, BookRoundSum, BookRow, BookTab, BookTable, BookText, Buy, Cols, Eq, Mark, QCol, QText, SlideHead, Solution, Step,
  RoundHill, WritePage, askSlide, clipSlide, defineLesson, endSlide, exitSlide, goalsSlide, mindSlide, storySlide,
} from '@engine';
import { IntroClip } from './clip';
import { StoryClip } from './story';

const FIND = 'أُقَرِّبُ إِلَى أَقْرَبِ عَشَرَةٍ، ثُمَّ أُقَدِّرُ نَاتِجَ الطَّرْحِ:';

/** أعلى صفحة ١٥٧: وسم «أتدرب» والتعليمة، وسحابة «أتذكّر» */
const PracticeTop = () => (
  <div className="bktop">
    <div>
      <BookTab kind="practice" page="ص ١٥٧" />
      <p className="bkinst">{FIND}</p>
    </div>
    <BookCloud lines={['١، ٢، ٣، ٤، تُقَرَّبُ إِلَى أَدْنَى لِأَقْرَبِ عَشَرَةٍ', 'وَ٥، ٦، ٧، ٨، ٩ تُقَرَّبُ إِلَى أَعْلَى لِأَقْرَبِ عَشَرَةٍ']} />
  </div>
);

/** نشتري بالنقود: يمثّلها الطلاب بالنقود الورقية */
const SHOP = Buy.shop([
  Buy.estDiff(Buy.it.bag(78), Buy.it.cap(32)),
  Buy.estDiff(Buy.it.shoes(61), Buy.it.ball(27)),
  Buy.estDiff(Buy.it.game(89), Buy.it.book(44)),
]);

export default defineLesson({
  shop: SHOP,
  meta: {
    id: 'g2-6-9-estimate-differences',
    design: 'v2',
    look: 'book',
    code: '٦-٩',
    title: 'تَقْدِيرُ نَاتِجِ الطَّرْحِ',
    shortTitle: 'تقدير ناتج الطرح',
    subject: 'الرياضيات',
    grade: 'الصف الثاني الابتدائي',
    chapter: 'الفصل السادس: طرح الأعداد المكونة من رقمين',
    source: 'الجزء الأول، ص ١٥٦–١٥٧',
    minutes: 45,
    idea: 'أُقَدِّرُ نَاتِجَ الطَّرْحِ.',
    bookQuestions: 14,
  },
  sectionDesc: {"engage": "أقرب عشرة", "explain": "أستعد", "elab": "نعمل معًا", "check": "الأسئلة ١–٤", "practice": "الأسئلة ٥–١٣", "hot": "السؤال ١٤", "close": "ملخص، تذكرة الخروج"},
  slides: [
    goalsSlide('أُقَدِّرُ نَاتِجَ الطَّرْحِ.', ["أُقَرِّبُ الْعَدَدَ إِلَى أَقْرَبِ عَشَرَةٍ.", "أَطْرَحُ الْعَشَرَاتِ.", "أُقَدِّرُ نَاتِجَ الطَّرْحِ."], <Mark>التَّقْرِيبُ</Mark>),
    askSlide('engage', 'أقرب عشرة', [["٤٧ أَقْرَبُ إِلَى:", ["٤٠", "٥٠", "٦٠"], "٥٠"], ["٢٢ أَقْرَبُ إِلَى:", ["٢٠", "٣٠", "١٠"], "٢٠"], ["٥٠ − ٢٠ = ؟", ["٣٠", "٧٠", "٣"], "٣٠"]], 'ربط بالدرس ٥-٨.'),
    storySlide(<StoryClip />, 'شغّل القصة. توقف عند السؤال واسأل: هل نحتاج العدد بالضبط؟ إلى أي عشرة نقرّب ٧٢ و٣٩؟'),
    {
      sec: 'explore', min: 2,
      notes: 'لا نحتاج العدد بالضبط: نقرّب كل عدد إلى أقرب عشرة.',
      content: (
        <>
          <SlideHead tag="نَحُلُّ سُؤَالَ الْقِصَّةِ" kind="ex">الْقِصَصُ</SlideHead>
          <Cols>
            <QCol>
              <QText>فِي الْمَكْتَبَةِ ٧٢ قِصَّةً، اسْتَعَارَ الطُّلَّابُ ٣٩ قِصَّةً. كَمْ قِصَّةً بَقِيَتْ تَقْرِيبًا؟</QText>
            </QCol>
            <Solution>
              <Step>نُقَرِّبُ ٧٢ إِلَى ٧٠</Step>
              <Step>نُقَرِّبُ ٣٩ إِلَى ٤٠</Step>
              <Step><Eq>٧٠ − ٤٠ = ٣٠</Eq></Step>
              <Step kind="ans" label="بَقِيَتْ تَقْرِيبًا">٣٠ قِصَّةً</Step>
            </Solution>
          </Cols>
        </>
      ),
    },
    {
      sec: 'explain', min: 6,
      notes: 'الصفحة كما في الكتاب. أنا أعمل: نقرب كل عدد ونتابع القوس على خط الأعداد، ثم نطرح العشرات.',
      content: (
        <>
          <BookTab kind="ready" page="ص ١٥٦" />
          <BookReady idea="أُقَدِّرُ نَاتِجَ الطَّرْحِ." words={['التَّقْرِيبُ']}>
            <p>إِذَا لَمْ أَكُنْ بِحَاجَةٍ إِلَى إِجَابَةٍ دَقِيقَةٍ فَإِنَّنِي أُقَدِّرُ الإِجَابَةَ. أُقَدِّرُ نَاتِجَ الطَّرْحِ: <Eq>٣٩ − ٣١</Eq></p>
            <div className="bkstep">
              <p><b>الْخُطْوَةُ ١:</b> أُقَرِّبُ كُلَّ عَدَدٍ إِلَى أَقْرَبِ ١٠</p>
              <div className="bknear">
                <BookFill className="near0">٣٩ أَقْرَبُ إِلَى ٤٠</BookFill>
                <BookFill className="near1">٣١ أَقْرَبُ إِلَى ٣٠</BookFill>
              </div>
            </div>
            <BookLine min={30} max={40} color="#1a1a1a" hops={[[39, 40], [31, 30]]} />
            <div className="bkstep">
              <p><b>الْخُطْوَةُ ٢:</b> أَطْرَحُ الْعَشَرَاتِ لأُقَدِّرَ نَاتِجَ الطَّرْحِ.</p>
              <BookRoundSum a={39} b={31} arrows />
            </div>
          </BookReady>
        </>
      ),
    },
    {
      sec: 'explain', min: 3,
      notes: 'قاعدة «أتذكّر» في الكتاب. قبل كل كشف اسأل: لو وقف العدد هنا، إلى أي جهة ينزل؟ ثم اكشف. الأسهل خطأً هو ٨٥.',
      content: (
        <>
          <SlideHead tag="أتذكَّرُ، ص ١٥٧" kind="rule">إِلَى أَيِّ عَشَرَةٍ نُقَرِّبُ؟</SlideHead>
          <RoundHill from={80} low={83} high={87} />
        </>
      ),
    },
    clipSlide(<IntroClip />, 'المقطع: ٦٨ − ٢٢ (مثال غير أمثلة الكتاب). أوقفه بعد سؤال العدد ٦٨ واسأل الطلاب: إلى أي عشرة يذهب؟'),
    {
      sec: 'elab', min: 2,
      notes: 'شريحة بيضاء لك: اكتب عددين واطلب من طالب أن يقرّبهما ويقدّر ناتج الطرح. امسح قبل الشريحة التالية.',
      content: <WritePage />,
    },
    askSlide('elab', 'أقرّب وأقدّر', [["٤٦ أَقْرَبُ إِلَى:", ["٤٠", "٥٠", "٦٠"], "٥٠"], ["١٣ أَقْرَبُ إِلَى:", ["١٠", "٢٠", "٣٠"], "١٠"], ["٤٦ − ١٣ يُسَاوِي تَقْرِيبًا:", ["٣٠", "٤٠", "٥٠"], "٤٠"]], 'نعمل معًا: اختر طالبًا بالعجلة.'),
    {
      sec: 'check', min: 5,
      notes: 'طالب لكل مسألة يكتب بالقلم في الخانات الفارغة، ثم اكشف الإجابة خانة خانة. امسح قبل الشريحة التالية.',
      content: (
        <>
          <BookTab kind="check" page="ص ١٥٦" />
          <p className="bkinst">{FIND}</p>
          <BookLine min={10} max={30} color="#0a72b8" />
          <BookRow time={120} items={[{ n: 1, a: 31, b: 18 }, { n: 2, a: 22, b: 14 }, { n: 3, a: 25, b: 11 }]} />
        </>
      ),
    },
    {
      sec: 'check', min: 2,
      notes: 'اطلب من طالبين أن يشرحا بكلماتهما. اسأل: إلى أي عشرة يقرب كل عدد؟ الإجابة الظاهرة مقترحة، وليست الصيغة الوحيدة.',
      content: (
        <>
          <BookTab kind="check" page="ص ١٥٦" />
          <BookText
            n={4} talk time={60} question="كَيْفَ أُقَدِّرُ نَاتِجَ طَرْحِ ٢١ مِنْ ٣٩؟" blank={1}
            lines={['٣٩ أَقْرَبُ إِلَى ٤٠', '٢١ أَقْرَبُ إِلَى ٢٠', <Eq>٤٠ − ٢٠ = ٢٠</Eq>]}
          />
        </>
      ),
    },
    {
      sec: 'practice', min: 4,
      notes: 'طالب لكل مسألة يكتب بالقلم، ثم اكشف الإجابة خانة خانة. المسائل ٥ إلى ١٣ في ثلاث شرائح، صف من الكتاب في كل شريحة.',
      content: (
        <>
          <PracticeTop />
          <BookLine min={20} max={60} step={5} color="#e4231f" />
          <BookRow time={120} items={[{ n: 5, a: 38, b: 27 }, { n: 6, a: 29, b: 23 }, { n: 7, a: 36, b: 28 }]} />
        </>
      ),
    },
    {
      sec: 'practice', min: 3,
      notes: 'انتبه إلى ٤٥: الآحاد ٥ فتقرب إلى ٥٠.',
      content: (
        <>
          <PracticeTop />
          <BookLine min={20} max={60} step={5} color="#e4231f" />
          <BookRow time={120} items={[{ n: 8, a: 43, b: 22 }, { n: 9, a: 58, b: 37 }, { n: 10, a: 45, b: 37 }]} />
        </>
      ),
    },
    {
      sec: 'practice', min: 3,
      notes: 'انتبه إلى ٥٥: تقرب إلى ٦٠.',
      content: (
        <>
          <PracticeTop />
          <BookLine min={20} max={60} step={5} color="#e4231f" />
          <BookRow time={120} items={[{ n: 11, a: 51, b: 39 }, { n: 12, a: 55, b: 26 }, { n: 13, a: 42, b: 23 }]} />
        </>
      ),
    },
    {
      sec: 'practice', min: 2,
      notes: 'شريحة بيضاء لك: أعد مسألة أخطأ فيها الطلاب، أو أعط مسألة جديدة. امسح قبل الشريحة التالية.',
      content: <WritePage />,
    },
    {
      sec: 'hot', min: 3,
      notes: 'نقرأ المسألة معًا، ثم نحلها على السطور. اسأل: أي عدد هو الأكبر؟ وأيها الأصغر؟',
      content: (
        <>
          <h2 className="bkhot">مسائلُ مهاراتِ التفكيرِ العُليا</h2>
          <BookText
            n={14} time={120}
            question={<><BookLabel>التَّفْسِيرُ الرِّيَاضِيُّ:</BookLabel> أَنْظُرُ إِلَى الْجَدْوَلِ؛ لِأَتَعَرَّفَ إِلَى أَكْبَرِ هَؤُلَاءِ الإِخْوَةِ عُمْرًا، وَأَصْغَرِهِمْ عُمْرًا، وَالْفَرْقِ بَيْنَ عُمْرِ أَكْبَرِهِمْ وَأَصْغَرِهِمْ.</>}
            lines={['الأَكْبَرُ: ثَامِرٌ', 'الأَصْغَرُ: مَازِنٌ', <>الْفَرْقُ: <Eq>١٥ − ١٠ = ٥</Eq> سَنَوَاتٍ</>]}
            side={<BookTable title="أَعْمَارُ الإِخْوَةِ بِالسَّنَوَاتِ" rows={[['صَالِحٌ', 13], ['ثَامِرٌ', 15], ['مَازِنٌ', 10], ['بَدْرٌ', 11]]} />}
          />
        </>
      ),
    },
    mindSlide(<>تَقْدِيرُ<br />نَاتِجِ الطَّرْحِ</>, [{"cap": "أُقَرِّبُ", "text": "كُلَّ عَدَدٍ إِلَى أَقْرَبِ عَشَرَةٍ"}, {"cap": "أَطْرَحُ", "text": "الْعَشَرَاتِ"}, {"cap": "مِثَالٌ", "text": "٣٩ − ٣١ يُسَاوِي ١٠ تَقْرِيبًا"}, {"cap": "أَتَذَكَّرُ", "text": "٥ وَمَا بَعْدَهَا إِلَى الْعَشَرَةِ الأَعْلَى"}]),
    exitSlide('أقدّر ناتج الطرح', [["٣٢ أَقْرَبُ إِلَى:", ["٣٠", "٤٠", "٢٠"], "٣٠"], ["٤٨ − ١٩ يُسَاوِي تَقْرِيبًا:", ["٢٠", "٣٠", "٤٠"], "٣٠"], ["٧٤ − ٢٦ يُسَاوِي تَقْرِيبًا:", ["٤٠", "٥٠", "٦٠"], "٤٠"]]),
    endSlide,
  ],
});
