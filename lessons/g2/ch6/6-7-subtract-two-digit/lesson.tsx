import {
  BookLabel, Cols, Eq, HBars, PlaceCard, PlaceSum, QCol, QuestionGroup, QuestionSlide, SlideHead, Solution, Step, SubMat, askSlide, clipSlide, defineLesson, endSlide, exitSlide, goalsSlide, mindSlide, storySlide,
  Buy, QText, SubBlocks, DigitsClip } from '@engine';
import { IntroClip } from './clip';
import { StoryClip } from './story';

const CHECK = 'أتأكَّدُ، ص ١٥٢';
const PRACTICE = 'أتدرَّبُ، ص ١٥٣';
const FIND = 'أَجِدُ نَاتِجَ الطَّرْحِ مُسْتَعْمِلًا الْقِطَعَ:';
const SOLVE = 'أَحُلُّ الْمَسْأَلَةَ، ص ١٥٣';
const FIND2 = 'أَجِدُ نَاتِجَ الطَّرْحِ:';

/** نشتري بالنقود: يمثّلها الطلاب بالنقود الورقية */
const SHOP = Buy.shop([
  Buy.change(Buy.it.shoes(37), 50),
  Buy.diff(Buy.it.bag(81), Buy.it.cap(46)),
  Buy.change(Buy.it.book(29), 73, { have: true }),
]);

/** مسائل مقطع الأرقام المتكلمة: اثنتان بلا إعادة تجميع واثنتان بإعادة تجميع */
const DIGITS: [number, number][] = [[57, 24], [89, 36], [65, 28], [94, 57]];

export default defineLesson({
  shop: SHOP,
  meta: {
    id: 'g2-6-7-subtract-two-digit',
    design: 'v2',
    code: '٦-٧',
    title: 'طَرْحُ عَدَدَيْنِ كُلٌّ مِنْهُمَا مُكَوَّنٌ مِنْ رَقْمَيْنِ',
    shortTitle: 'طرح عددين من رقمين',
    subject: 'الرياضيات',
    grade: 'الصف الثاني الابتدائي',
    chapter: 'الفصل السادس: طرح الأعداد المكونة من رقمين',
    source: 'الجزء الأول، ص ١٥٢–١٥٣',
    minutes: 45,
    idea: 'أَطْرَحُ عَدَدَيْنِ كُلٌّ مِنْهُمَا مُكَوَّنٌ مِنْ رَقْمَيْنِ.',
    bookQuestions: 14,
  },
  sectionDesc: {"engage": "أتذكر", "explain": "أستعد", "elab": "نعمل معًا", "check": "الأسئلة ١–٤", "practice": "الأسئلة ٥–١٣", "hot": "السؤال ١٤", "close": "ملخص، تذكرة الخروج"},
  slides: [
    goalsSlide('أَطْرَحُ عَدَدَيْنِ كُلٌّ مِنْهُمَا مُكَوَّنٌ مِنْ رَقْمَيْنِ.', ["أُفَكِّرُ: هَلْ تَكْفِي الآحَادُ؟", "أَطْرَحُ الآحَادَ.", "أَطْرَحُ الْعَشَرَاتِ."]),
    askSlide('engage', 'أتذكر', [["٣٢ − ٧ = ؟", ["٢٥", "٣٥", "٢٦"], "٢٥"], ["٦٤ − ٢١ = ؟", ["٤٣", "٤٥", "٨٥"], "٤٣"], ["٧٠ − ٣٠ = ؟", ["٤٠", "٤", "١٠٠"], "٤٠"]], 'ربط بالدرسين ٦-٣ و٦-٦.'),
    storySlide(<StoryClip />, 'شغّل القصة. توقف عند السؤال واسأل: هل تكفي الآحاد؟ ماذا نفعل أولًا؟'),
    {
      sec: 'explore', min: 2,
      notes: 'نفك عشرة، ثم نطرح الآحاد، ثم العشرات.',
      content: (
        <>
          <SlideHead tag="نَحُلُّ سُؤَالَ الْقِصَّةِ" kind="ex">الْحَلْوَى</SlideHead>
          <Cols>
            <QCol>
              <QText>مَعَ سَالِمٍ ٦١ حَبَّةً، يُوَزِّعُ مِنْهَا ٢٤ حَبَّةً. كَمْ حَبَّةً تَبْقَى مَعَهُ؟</QText>
            </QCol>
            <Solution>
              <Step>حَبَّةٌ وَاحِدَةٌ لَا تَكْفِي لِنَطْرَحَ ٤</Step>
              <Step>نَفُكُّ عَشَرَةً: ٥ عَشَرَاتٍ وَ١١ آحَادًا</Step>
              <Step>الْآحَادُ: <Eq>١١ − ٤ = ٧</Eq></Step>
              <Step>الْعَشَرَاتُ: <Eq>٥ − ٢ = ٣</Eq></Step>
              <Step><Eq>٦١ − ٢٤ = ٣٧</Eq></Step>
              <Step kind="ans" label="تَبْقَى">٣٧ حَبَّةً</Step>
            </Solution>
          </Cols>
        </>
      ),
    },
    {
      sec: 'explore', min: 4,
      notes: 'اسأل قبل كل ضغطة: هل تكفي الآحاد؟ غيّر أي رقم بزري + و− بجانبه. جرّب مسألة تكفي آحادها أيضًا.',
      content: (
        <>
          <SlideHead tag="نُجَرِّبُ بِالْمُكَعَّبَاتِ" kind="ex">نَفُكُّ عَشَرَةً</SlideHead>
          <SubBlocks a={43} b={15} />
        </>
      ),
    },
    {
      sec: 'explain', min: 5,
      notes: 'أنا أعمل: نعيد التجميع، ثم نطرح الآحاد، ثم العشرات.',
      content: (
        <>
          <SlideHead tag="أستعدُّ، ص ١٥٢" kind="rule">أجد ناتج الطرح ٥٢ − ١٧</SlideHead>
          <Cols even>
            <QCol>
              <Solution>
                <Step><BookLabel>الْخُطْوَةُ ١:</BookLabel> هَلْ نَسْتَطِيعُ أَنْ نَطْرَحَ ٧ آحَادٍ؟</Step>
                <Step><BookLabel>الْخُطْوَةُ ٢:</BookLabel> ٢ آحَادٍ + ١٠ آحَادٍ = ١٢ آحَادًا</Step>
              </Solution>
            </QCol>
            <PlaceSum nums={[52, 17]} op="−" table carry matHl />
            <SubMat a={52} b={17} />
          </Cols>
        </>
      ),
    },
    {
      sec: 'explain', min: 3,
      notes: 'الأرقام تتكلم في أربعة أمثلة: اثنان بلا إعادة تجميع، ثم اثنان بإعادة تجميع. أوقفه بعد سؤال «هل تكفي الآحاد؟» في كل مثال واسأل الطلاب.',
      content: (
        <>
          <SlideHead tag="مَقْطَعٌ كَرْتُونِيٌّ" kind="rule">مَتَى نُعِيدُ التَّجْمِيعَ؟</SlideHead>
          <DigitsClip examples={DIGITS} />
        </>
      ),
    },
    clipSlide(<IntroClip />, 'المقطع: ٧٣ − ٤٨ (مثال غير أمثلة الكتاب).'),
    askSlide('elab', 'أطرح وأعيد التجميع', [["٤٢ − ١٨: مَاذَا نَكْتُبُ فَوْقَ الآحَادِ؟", ["١٢", "٢", "١٨"], "١٢"], ["٤٢ − ١٨: نَاتِجُ الآحَادِ؟", ["٤", "٦", "٨"], "٤"], ["٤٢ − ١٨ = ؟", ["٢٤", "٣٤", "٣٦"], "٢٤"]], 'نعمل معًا: اختر طالبًا بالعجلة.'),
    {
      sec: 'check', min: 6,
      notes: 'السؤال ٢ بلا إعادة تجميع.',
      content: (
        <QuestionGroup source={CHECK} instruction={FIND} cols={3} time={150}>
          <PlaceCard n={1} nums={[35, 17]} op="−" table carry />
          <PlaceCard n={2} nums={[47, 24]} op="−" table carry />
          <PlaceCard n={3} nums={[41, 16]} op="−" table carry />
        </QuestionGroup>
      ),
    },
    {
      sec: 'check', min: 2,
      notes: 'اطلب من طالبين أن يشرحا بكلماتهما.',
      content: (
        <QuestionSlide
          source={CHECK} n={4} tags={[{ kind: 'warn', text: 'أتحدَّثُ' }]} chart={null}
          question="كَيْفَ يَخْتَلِفُ طَرْحُ ٤١ − ١٦ عَنْ طَرْحِ ٤١ − ٦؟"
          hint="مَاذَا نَطْرَحُ فِي كُلِّ مَرَّةٍ؟"
          steps={[
            { text: <Eq>٤١ − ١٦ = ٢٥</Eq> },
            { text: <Eq>٤١ − ٦ = ٣٥</Eq> },
            { text: 'فِي ٤١ − ١٦ أَطْرَحُ الآحَادَ وَالْعَشَرَاتِ، وَفِي ٤١ − ٦ أَطْرَحُ الآحَادَ فَقَطْ.', kind: 'ans', label: 'إِجَابَةٌ مُقْتَرَحَةٌ' },
          ]}
        />
      ),
    },
    {
      sec: 'practice', min: 5,
      notes: 'كل ضغطة خانة.',
      content: (
        <QuestionGroup source={PRACTICE} instruction={FIND2} cols={3} time={150}>
          <PlaceCard n={5} nums={[50, 24]} op="−" table carry />
          <PlaceCard n={6} nums={[82, 37]} op="−" table carry />
          <PlaceCard n={7} nums={[37, 29]} op="−" table carry />
        </QuestionGroup>
      ),
    },
    {
      sec: 'practice', min: 4,
      notes: 'بلا جدول: الخط المنقط يفصل بين المنزلتين.',
      content: (
        <QuestionGroup source={PRACTICE} instruction={FIND2} cols={3} time={120}>
          <PlaceCard n={8} nums={[26, 19]} op="−" carry />
          <PlaceCard n={9} nums={[74, 18]} op="−" carry />
          <PlaceCard n={10} nums={[46, 23]} op="−" carry />
        </QuestionGroup>
      ),
    },
    {
      sec: 'practice', min: 4,
      notes: 'كل ضغطة خانة. اسأل قبل كل سؤال: هل تكفي الآحاد؟ السؤال ١٢ وحده يحتاج إعادة تجميع.',
      content: (
        <QuestionGroup source={PRACTICE} instruction={FIND2} cols={3} time={90}>
          <PlaceCard n={11} nums={[87, 72]} op="−" carry />
          <PlaceCard n={12} nums={[34, 26]} op="−" carry />
          <PlaceCard n={13} nums={[47, 36]} op="−" carry />
        </QuestionGroup>
      ),
    },
    {
      sec: 'hot', min: 4,
      notes: 'نقرأ المسألة معًا، ثم نحلها خطوة خطوة.',
      content: (
        <QuestionSlide
          source={SOLVE} n={14} chart={<HBars title="عَدَدُ الأَصْدَافِ الَّتِي جُمِعَتْ" labels={['إِيمَانُ', 'لُبْنَى', 'كَرِيمَةُ']} values={[14, 16, 8]} max={16} grid={2} lab={2} color="#f4a261" />} time={120}
          question={<><BookLabel>أَسْتَعْمِلُ الْبَيَانَاتِ:</BookLabel> أَضَعُ سُؤَالًا عَلَى الإِجَابَةِ الْمُعْطَاةِ مُسْتَعْمِلًا التَّمْثِيلَ الآتِيَ: إِذَا كَانَتِ الإِجَابَةُ «إِيمَانُ»، فَالسُّؤَالُ هُوَ: وَإِذَا كَانَتِ الإِجَابَةُ ٢٤، فَالسُّؤَالُ هُوَ:</>}
          hint="مَاذَا نَقْرَأُ مِنَ التَّمْثِيلِ لِكُلِّ بِنْتٍ؟"
          steps={[
            { text: <Eq>١٦ + ٨ = ٢٤</Eq> },
            { text: 'مَنْ جَمَعَتْ ١٤ صَدَفَةً؟', kind: 'ans', label: 'الإِجَابَةُ «إِيمَانُ»' },
            { text: 'كَمْ صَدَفَةً جَمَعَتْ لُبْنَى وَكَرِيمَةُ مَعًا؟', kind: 'ans', label: 'الإِجَابَةُ ٢٤' },
          ]}
        />
      ),
    },
    mindSlide(<>أَطْرَحُ رَقْمَيْنِ<br />مِنْ رَقْمَيْنِ</>, [{"cap": "أُفَكِّرُ", "text": "هَلْ تَكْفِي الآحَادُ؟"}, {"cap": "أَطْرَحُ", "text": "الآحَادَ أَوَّلًا"}, {"cap": "ثُمَّ", "text": "الْعَشَرَاتِ"}, {"cap": "مِثَالٌ", "text": "٥٢ − ١٧ = ٣٥"}]),
    exitSlide('أطرح عددين', [["٣٨ − ١٥ = ؟", ["٢٣", "٢٤", "٥٣"], "٢٣"], ["٦٣ − ٢٧ = ؟", ["٣٦", "٤٦", "٤٤"], "٣٦"], ["٨٠ − ٤٥ = ؟", ["٣٥", "٤٥", "٢٥"], "٣٥"]]),
    endSlide,
  ],
});
