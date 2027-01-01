import {
  BookLabel, Card, Cols, DivExplorer, DivGroups, DivModel, DivNames, Eq, Mark, QCol, QText, QuestionSlide, SlideHead, Solution, Step, askSlide, clipSlide, defineLesson, endSlide, exitSlide, goalsSlide, mindSlide, storySlide,
} from '@engine';
import { IntroClip } from './clip';
import { StoryClip } from './story';

const THINK = 'فكِّرْ، ص ١٤';
const CHECK = 'تأكَّدْ، ص ١٤';
const WRITE = 'اُكْتُبْ جُملةَ القِسمةِ المُناسبةَ:';
const USE = 'استعمِلْ قِطَعَ النَّماذجِ للقسمةِ في كلٍّ ممَّا يأتِي:';

export default defineLesson({
  meta: {
    id: 'g4-7-1-a-explore-divide-model',
    design: 'v2',
    code: '٧-١',
    title: 'استكشافٌ: تمثيلُ القسمةِ بنموذجٍ',
    shortTitle: 'استكشاف: تمثيل القسمة بنموذج',
    subject: 'الرياضيات',
    grade: 'الصف الرابع الابتدائي',
    chapter: 'الفصل السابع: القسمة على عدد من رقم واحد',
    source: 'الجزء الثاني، ص ١٣–١٤',
    minutes: 45,
    idea: 'أَسْتَكْشِفُ القِسمةَ علَى عددٍ مِن رقمٍ واحدٍ.',
    bookQuestions: 9,
  },
  sectionDesc: { engage: 'نتذكر، قصة', explore: 'قطع النماذج', explain: 'نشاطا الكتاب', check: 'الأسئلة ١–٩', close: 'ملخص، تذكرة الخروج' },
  slides: [
    goalsSlide('أَسْتَكْشِفُ القِسمةَ علَى عددٍ مِن رقمٍ واحدٍ.', ['أُمثِّلُ المقسومَ بالعشراتِ والآحادِ.', 'أُوزِّعُ العشراتِ، ثمَّ الآحادَ.', 'أجدُ ناتجَ القسمةِ والباقيَ.'], <Mark>المقسومُ، المقسومُ عليهِ، ناتجُ القسمةِ، الباقي</Mark>),
    askSlide('engage', 'العشراتُ والآحادُ', [['١٢ ÷ ٣ = ؟', ['٤', '٣', '٩'], '٤'], ['كمْ عشرةً في العددِ ٥٦؟', ['٥', '٦', '٥٦'], '٥'], ['عشرةٌ واحدةٌ = ؟ آحادٍ', ['١٠', '١', '١٠٠'], '١٠']], 'نراجع حقائق القسمة، وأن العشرة تُفك إلى ١٠ آحاد.'),
    storySlide(<StoryClip />, 'شغّل القصة. توقف عند السؤال واسأل: ماذا نفعل بالعشرة التي بقيت؟'),
    {
      sec: 'explore', min: 3,
      notes: 'كل ضغطة تحرك القطع. قبل فك العشرة اسأل: هل نقدر أن نوزع عشرة واحدة على ٣ صناديق؟',
      content: (
        <>
          <SlideHead tag="نَحُلُّ سُؤَالَ الْقِصَّةِ" kind="ex">الْكُرَاتُ</SlideHead>
          <Cols>
            <QCol>
              <QText>نُوَزِّعُ ٤٢ كُرَةً بِالتَّسَاوِي عَلَى ٣ صَنَادِيقَ. كَمْ كُرَةً فِي كُلِّ صُنْدُوقٍ؟</QText>
              <Solution>
                <Step hl={['m0']}>٤٢ هِيَ ٤ عَشَرَاتٍ وَ٢ مِنَ الْآحَادِ</Step>
                <Step hl={['m1']}>فِي كُلِّ صُنْدُوقٍ عَشَرَةٌ، وَتَبْقَى عَشَرَةٌ</Step>
                <Step hl={['m2']}>نَفُكُّ الْعَشَرَةَ: يَصِيرُ مَعَنَا ١٢ مِنَ الْآحَادِ</Step>
                <Step hl={['m3']}>نُوَزِّعُهَا: ٤ فِي كُلِّ صُنْدُوقٍ</Step>
                <Step kind="ans" label="فِي كُلِّ صُنْدُوقٍ">١٤ كُرَةً</Step>
              </Solution>
            </QCol>
            <DivModel a={42} d={3} />
          </Cols>
        </>
      ),
    },
    {
      sec: 'explore', min: 5,
      notes: 'غيّر أي عدد من السبورة أو من الجوال، ثم وزّع خطوة خطوة. جرّب ٤٢ ÷ ٥: العشرات لا تكفي، فنفكها كلها.',
      content: (
        <>
          <SlideHead tag="نُجَرِّبُ مِثَالًا آخَرَ" kind="ex">نُوَزِّعُ الْقِطَعَ</SlideHead>
          <DivExplorer a={47} d={3} />
        </>
      ),
    },
    {
      sec: 'explain', min: 3,
      notes: 'اقرأ التعريفات من الكتاب، واطلب من طالب أن يشير إلى كل اسم على الصورة.',
      content: (
        <>
          <SlideHead tag="استكشافٌ، ص ١٣" kind="rule">أسماءُ أجزاءِ القسمةِ</SlideHead>
          <Cols even>
            <Card kind="rule">
              <Mark>المَقْسُومُ</Mark> هوَ العددُ الَّذي سَيُقَسَّمُ. أمَّا <Mark>المَقْسُومُ عليهِ</Mark> فهوَ العددُ الَّذي يُقْسَمُ عليهِ العددُ المَقْسُومُ. والعددُ الَّذي ينتجُ عَن عمليَّةِ القِسمةِ يُسمَّى <Mark>ناتجَ القِسمةِ</Mark>.
            </Card>
            <DivNames />
          </Cols>
        </>
      ),
    },
    {
      sec: 'explain', min: 5,
      notes: 'النشاط ١ من الكتاب: العشرات تتوزع كلها، فلا نحتاج إلى فك.',
      content: (
        <>
          <SlideHead tag="نشاطٌ، ص ١٣" kind="rule">أوجدْ ناتجَ: ٣٩ ÷ ٣</SlideHead>
          <Cols>
            <QCol>
              <Solution>
                <Step hl={['m0']}><BookLabel>الخُطوةُ ١:</BookLabel> نُمثِّلُ ٣٩: ٣ عشراتٍ و٩ آحادٍ</Step>
                <Step hl={['m1']}><BookLabel>الخُطوةُ ٢:</BookLabel> نُقسِّمُ العشراتِ: عشرةٌ في كلِّ مجموعةٍ</Step>
                <Step hl={['m3']}><BookLabel>الخُطوةُ ٣:</BookLabel> نُقسِّمُ الآحادَ: ٣ آحادٍ في كلِّ مجموعةٍ</Step>
                <Step kind="ans" label="إذنْ"><Eq>٣٩ ÷ ٣ = ١٣</Eq></Step>
              </Solution>
            </QCol>
            <DivModel a={39} d={3} />
          </Cols>
        </>
      ),
    },
    {
      sec: 'explain', min: 6,
      notes: 'النشاط ٢ من الكتاب. القطع الزرقاء هي العشرة التي أعدنا تجميعها. الآحاد الثلاثة الباقية لا تكفي ٥ مجموعات.',
      content: (
        <>
          <SlideHead tag="نشاطٌ، ص ١٤" kind="rule">أَوْجِدْ ناتجَ ٦٨ ÷ ٥</SlideHead>
          <Cols>
            <QCol>
              <Solution>
                <Step hl={['m0']}><BookLabel>الخُطوةُ ١:</BookLabel> نُمثِّلُ ٦٨: ٦ عشراتٍ و٨ آحادٍ</Step>
                <Step hl={['m1']}><BookLabel>الخُطوةُ ٢:</BookLabel> نُقسِّمُ العشراتِ، وتبقَى عشرةٌ</Step>
                <Step hl={['m2']}><BookLabel>الخُطوةُ ٣:</BookLabel> نُعيدُ تجميعَ العشرةِ: ١٨ منَ الآحادِ</Step>
                <Step hl={['m3']}>نُقسِّمُ الآحادَ: ٣ في كلِّ مجموعةٍ، ويبقَى ٣</Step>
                <Step kind="ans" label="إذنْ"><Eq>٦٨ ÷ ٥ = ١٣</Eq> والباقي ٣</Step>
              </Solution>
            </QCol>
            <DivModel a={68} d={5} />
          </Cols>
        </>
      ),
    },
    clipSlide(<IntroClip />, 'المقطع: ٥٣ ÷ ٤ (مثال غير أمثلة الكتاب).'),
    {
      sec: 'check', min: 3,
      notes: 'اسأل قبل كل ضغطة: ماذا نفعل الآن؟',
      content: (
        <QuestionSlide
          source={THINK} n={1} chart={<DivModel a={58} d={4} />} time={120}
          question="كيفَ تستعملُ قِطَعَ النَّماذجِ لِتَجِدَ ناتجَ ٥٨ ÷ ٤؟"
          hint="بماذا نبدأُ: العشراتِ أمِ الآحادِ؟"
          steps={[
            { text: 'نُمثِّلُ ٥٨: ٥ عشراتٍ و٨ آحادٍ', hl: ['m0'] },
            { text: 'نُقسِّمُ العشراتِ، وتبقَى عشرةٌ', hl: ['m1'] },
            { text: 'نُعيدُ تجميعَها: ١٨ منَ الآحادِ', hl: ['m2'] },
            { text: 'نُقسِّمُ الآحادَ: ٤ في كلِّ مجموعةٍ', hl: ['m3'] },
            { text: <><Eq>٥٨ ÷ ٤ = ١٤</Eq> والباقي ٢</>, kind: 'ans', label: 'الناتجُ' },
          ]}
        />
      ),
    },
    {
      sec: 'check', min: 2,
      notes: 'اطلب من طالبين أن يشرحا بكلماتهما.',
      content: (
        <QuestionSlide
          source={THINK} n={2} chart={null}
          question="فَسِّرْ ما يعنِيهِ وُجُودُ باقٍ عندَ القِسمَةِ."
          hint="هلْ كَفَتِ القطعُ الأخيرةُ كلَّ المجموعاتِ؟"
          steps={[{ text: 'الباقِي ما لمْ نستطعْ توزيعَهُ بالتَّساوِي، وهوَ أقلُّ منَ المقسومِ عليهِ.', kind: 'ans', label: 'إِجَابَةٌ مُقْتَرَحَةٌ' }]}
        />
      ),
    },
    {
      sec: 'check', min: 2,
      notes: 'نعد المجموعات، ثم ما في المجموعة الواحدة.',
      content: (
        <QuestionSlide
          source={CHECK} n={3} chart={<DivGroups a={45} d={3} />} time={90}
          question={WRITE}
          hint="كمْ مجموعةً؟ وكمْ في كلِّ مجموعةٍ؟"
          steps={[
            { text: 'معَنا ٣ مجموعاتٍ، في كلِّ مجموعةٍ ١٥' },
            { text: <>العددُ كلُّهُ: <Eq>١٥ × ٣ = ٤٥</Eq></> },
            { text: <Eq>٤٥ ÷ ٣ = ١٥</Eq>, kind: 'ans', label: 'جملةُ القسمةِ' },
          ]}
        />
      ),
    },
    {
      sec: 'check', min: 2,
      notes: 'المكعب الذي خارج المجموعات هو الباقي.',
      content: (
        <QuestionSlide
          source={CHECK} n={4} chart={<DivGroups a={57} d={4} />} time={90}
          question={WRITE}
          hint="ماذا نُسمِّي المكعَّبَ الَّذي خارجَ المجموعاتِ؟"
          steps={[
            { text: 'معَنا ٤ مجموعاتٍ، في كلِّ مجموعةٍ ١٤' },
            { text: <>العددُ كلُّهُ: <Eq>١٤ × ٤ + ١ = ٥٧</Eq></> },
            { text: <><Eq>٥٧ ÷ ٤ = ١٤</Eq> والباقي ١</>, kind: 'ans', label: 'جملةُ القسمةِ' },
          ]}
        />
      ),
    },
    {
      sec: 'check', min: 3,
      notes: 'يمثلها الطلاب بالقطع أو بالرسم، ثم نكشف خطوة خطوة.',
      content: (
        <QuestionSlide
          source={CHECK} n={5} chart={<DivModel a={36} d={2} />} time={120}
          question={<>{USE} <Eq>٣٦ ÷ ٢</Eq></>}
          hint="هلْ تتوزَّعُ ٣ عشراتٍ على مجموعتينِ بالتَّساوِي؟"
          steps={[
            { text: '٣ عشراتٍ و٦ آحادٍ', hl: ['m0'] },
            { text: 'عشرةٌ في كلِّ مجموعةٍ، وتبقَى عشرةٌ', hl: ['m1'] },
            { text: 'نُعيدُ تجميعَها: ١٦ منَ الآحادِ', hl: ['m2'] },
            { text: '٨ آحادٍ في كلِّ مجموعةٍ', hl: ['m3'] },
            { text: <Eq>٣٦ ÷ ٢ = ١٨</Eq>, kind: 'ans', label: 'الناتجُ' },
          ]}
        />
      ),
    },
    {
      sec: 'check', min: 1,
      notes: 'واجب: يحله الطلاب في البيت. الحل هنا للمراجعة.',
      content: (
        <QuestionSlide
          source={CHECK} n={6} tags={[{ kind: 'warn', text: 'واجب' }]} chart={<DivModel a={48} d={3} />}
          question={<>{USE} <Eq>٤٨ ÷ ٣</Eq></>}
          hint="كمْ عشرةً تبقَى؟"
          steps={[
            { text: '٤ عشراتٍ و٨ آحادٍ', hl: ['m0'] },
            { text: 'عشرةٌ في كلِّ مجموعةٍ، وتبقَى عشرةٌ', hl: ['m1'] },
            { text: 'نُعيدُ تجميعَها: ١٨ منَ الآحادِ', hl: ['m2'] },
            { text: '٦ آحادٍ في كلِّ مجموعةٍ', hl: ['m3'] },
            { text: <Eq>٤٨ ÷ ٣ = ١٦</Eq>, kind: 'ans', label: 'الناتجُ' },
          ]}
        />
      ),
    },
    {
      sec: 'check', min: 3,
      notes: 'فيها باقٍ. اسأل: لماذا لم نوزع المكعب الأخير؟',
      content: (
        <QuestionSlide
          source={CHECK} n={7} chart={<DivModel a={57} d={4} />} time={120}
          question={<>{USE} <Eq>٥٧ ÷ ٤</Eq></>}
          hint="كمْ عشرةً تبقَى؟"
          steps={[
            { text: '٥ عشراتٍ و٧ آحادٍ', hl: ['m0'] },
            { text: 'عشرةٌ في كلِّ مجموعةٍ، وتبقَى عشرةٌ', hl: ['m1'] },
            { text: 'نُعيدُ تجميعَها: ١٧ منَ الآحادِ', hl: ['m2'] },
            { text: '٤ آحادٍ في كلِّ مجموعةٍ، ويبقَى ١', hl: ['m3'] },
            { text: <><Eq>٥٧ ÷ ٤ = ١٤</Eq> والباقي ١</>, kind: 'ans', label: 'الناتجُ' },
          ]}
        />
      ),
    },
    {
      sec: 'check', min: 1,
      notes: 'واجب: هنا تبقى عشرتان، فنفك الاثنتين.',
      content: (
        <QuestionSlide
          source={CHECK} n={8} tags={[{ kind: 'warn', text: 'واجب' }]} chart={<DivModel a={77} d={5} />}
          question={<>{USE} <Eq>٧٧ ÷ ٥</Eq></>}
          hint="كمْ عشرةً تبقَى؟"
          steps={[
            { text: '٧ عشراتٍ و٧ آحادٍ', hl: ['m0'] },
            { text: 'عشرةٌ في كلِّ مجموعةٍ، وتبقَى عشرتانِ', hl: ['m1'] },
            { text: 'نُعيدُ تجميعَهما: ٢٧ منَ الآحادِ', hl: ['m2'] },
            { text: '٥ آحادٍ في كلِّ مجموعةٍ، ويبقَى ٢', hl: ['m3'] },
            { text: <><Eq>٧٧ ÷ ٥ = ١٥</Eq> والباقي ٢</>, kind: 'ans', label: 'الناتجُ' },
          ]}
        />
      ),
    },
    {
      sec: 'check', min: 2,
      notes: 'يكتب الطلاب في الدفتر، ثم يقرأ اثنان ما كتباه.',
      content: (
        <QuestionSlide
          source={CHECK} n={9} tags={[{ kind: 'warn', text: 'اُكْتُبْ' }]} chart={<DivModel a={79} d={6} />}
          question="كيفَ تستعملُ قِطَعَ النَّماذجِ لتجدَ ناتجَ ٧٩ ÷ ٦"
          hint="ما الخطواتُ الَّتي كرَّرناها في كلِّ سؤالٍ؟"
          steps={[
            { text: 'نُمثِّلُ ٧٩: ٧ عشراتٍ و٩ آحادٍ', hl: ['m0'] },
            { text: 'نُقسِّمُ العشراتِ على ٦ مجموعاتٍ', hl: ['m1'] },
            { text: 'نُعيدُ تجميعَ العشرةِ الباقيةِ', hl: ['m2'] },
            { text: 'نُقسِّمُ ١٩ منَ الآحادِ', hl: ['m3'] },
            { text: <><Eq>٧٩ ÷ ٦ = ١٣</Eq> والباقي ١</>, kind: 'ans', label: 'الناتجُ' },
          ]}
        />
      ),
    },
    mindSlide(<>القسمةُ<br />بالنَّماذجِ</>, [{ cap: 'أوَّلًا', text: 'أُمثِّلُ المقسومَ بالقطعِ' }, { cap: 'ثانيًا', text: 'أُقسِّمُ العشراتِ' }, { cap: 'ثالثًا', text: 'أُعيدُ تجميعَ العشراتِ الباقيةِ، ثمَّ أُقسِّمُ الآحادَ' }, { cap: 'الباقي', text: 'أقلُّ منَ المقسومِ عليهِ' }]),
    exitSlide('أقسم بالنماذج', [['٤٦ ÷ ٢ = ؟', ['٢٣', '٢٤', '١٣'], '٢٣'], ['٦٥ ÷ ٥ = ؟', ['١٣', '١١', '١٥'], '١٣'], ['٥٥ ÷ ٤ = ؟', ['١٣ والباقي ٣', '١٣ والباقي ١', '١١ والباقي ٣'], '١٣ والباقي ٣']]),
    endSlide,
  ],
});
