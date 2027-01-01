import {
  BookLabel, Card, Cols, DivExplorer, DivGroups, DivModel, DivWork, Eq, LongDiv, QCard, QCol, QText, QuestionGroup, QuestionSlide, SlideHead, Solution, Step, askSlide, clipSlide, defineLesson, endSlide, exitSlide, goalsSlide, mindSlide, storySlide,
} from '@engine';
import { IntroClip } from './clip';
import { StoryClip } from './story';

const CHECK = 'تأكَّدْ، ص ١٦';
const PRACTICE = 'تدرَّبْ وحُلَّ المسائلَ، ص ١٧';
const REAL = 'مسألةٌ منْ واقعِ الحياةِ، ص ١٧';
const HOT = 'مسائلُ مهاراتِ التفكيرِ العُليا، ص ١٧';
const DIVIDE = 'اقسِمْ، ثمَّ تَحَقَّقْ مِن إِجابتِكَ:';

export default defineLesson({
  meta: {
    id: 'g4-7-1-divide-remainder',
    design: 'v2',
    code: '٧-١',
    title: 'القسمةُ معَ باقٍ',
    shortTitle: 'القسمة مع باقٍ',
    subject: 'الرياضيات',
    grade: 'الصف الرابع الابتدائي',
    chapter: 'الفصل السابع: القسمة على عدد من رقم واحد',
    source: 'الجزء الثاني، ص ١٥–١٧',
    minutes: 45,
    idea: 'أُجْرِي القِسمةَ معَ وجودِ باقٍ وبدونِ باقٍ.',
    bookQuestions: 19,
  },
  sectionDesc: { engage: 'نتذكر، قصة', explore: 'قطع النماذج', explain: 'أمثلة الكتاب', elab: 'نعمل معًا', check: 'الأسئلة ١–٦', practice: 'الأسئلة ٧–١٦', hot: 'الأسئلة ١٧–١٩', close: 'ملخص، تذكرة الخروج' },
  slides: [
    goalsSlide('أُجْرِي القِسمةَ معَ وجودِ باقٍ وبدونِ باقٍ.', ['أقسمُ العشراتِ، ثمَّ الآحادَ.', 'أُميِّزُ الباقيَ وأُفسِّرُ معناهُ.', 'أتحقَّقُ منْ إجابتي بالضَّربِ.']),
    askSlide('engage', 'نقسمُ ونضربُ', [['كمْ ٤ في ٧؟', ['١', '٢', '٣'], '١'], ['١٨ ÷ ٣ = ؟', ['٦', '٥', '٩'], '٦'], ['٣ × ٦ + ٢ = ؟', ['٢٠', '١٨', '١١'], '٢٠']], 'هذه المهارات نحتاجها في كل خطوة من القسمة.'),
    storySlide(<StoryClip />, 'شغّل القصة. توقف عند السؤال واسأل: هل ستمتلئ الرفوف بالتساوي؟'),
    {
      sec: 'explore', min: 2,
      notes: 'كل ضغطة تحرك القطع كما في الاستكشاف.',
      content: (
        <>
          <SlideHead tag="نَحُلُّ سُؤَالَ الْقِصَّةِ" kind="ex">الْمَكْتَبَةُ</SlideHead>
          <Cols>
            <QCol>
              <QText>نُرَتِّبُ ٥٠ كِتَابًا بِالتَّسَاوِي عَلَى ٤ رُفُوفٍ. كَمْ كِتَابًا عَلَى كُلِّ رَفٍّ؟ وَكَمْ كِتَابًا يَبْقَى؟</QText>
              <Solution>
                <Step hl={['m0']}>٥٠ هِيَ ٥ عَشَرَاتٍ</Step>
                <Step hl={['m1']}>عَلَى كُلِّ رَفٍّ عَشَرَةٌ، وَتَبْقَى عَشَرَةٌ</Step>
                <Step hl={['m2']}>نَفُكُّ الْعَشَرَةَ إِلَى ١٠ آحَادٍ</Step>
                <Step hl={['m3']}>عَلَى كُلِّ رَفٍّ كِتَابَانِ آخَرَانِ</Step>
                <Step kind="ans" label="عَلَى كُلِّ رَفٍّ">١٢ كِتَابًا، وَيَبْقَى كِتَابَانِ</Step>
              </Solution>
            </QCol>
            <DivModel a={50} d={4} />
          </Cols>
        </>
      ),
    },
    {
      sec: 'explore', min: 4,
      notes: 'غيّر الأعداد، واسأل قبل كل زر: هل يبقى شيء؟',
      content: (
        <>
          <SlideHead tag="نُجَرِّبُ مِثَالًا آخَرَ" kind="ex">هَلْ يَبْقَى شَيْءٌ؟</SlideHead>
          <DivExplorer a={76} d={3} />
        </>
      ),
    },
    {
      sec: 'explain', min: 2,
      notes: 'اقرأ المسألة، واسأل: كم عدد الأشخاص كلهم؟',
      content: (
        <>
          <SlideHead tag="اسْتَعِدَّ، ص ١٥" kind="rule">المُتْحَفُ الوَطنيُّ</SlideHead>
          <QText>قرَّرَ طلَّابُ الصَّفِّ الرَّابعِ الذَّهابَ إلى الْمُتْحَفِ الْوَطَنِي السُّعُودِي. إذا كانَ كلُّ مقْعَدٍ في الحافلةِ يَتَّسعُ لِشخصينِ، وكانَ هناكَ ٢٧ طالبًا و٣ معلِّمينَ، فكمْ مقعدًا يحتاجُ إليهِ الطلَّابُ والمعلِّمونَ؟</QText>
          <Solution>
            <Step>نجمعُ الأشخاصَ: <Eq>٢٧ + ٣ = ٣٠</Eq></Step>
            <Step>في كلِّ مقعدٍ شخصانِ، فنقسمُ على ٢</Step>
            <Step kind="ans" label="العمليَّةُ"><Eq>٣٠ ÷ ٢</Eq></Step>
          </Solution>
        </>
      ),
    },
    {
      sec: 'explain', min: 5,
      notes: 'أنا أعمل. كرر مع كل رقم: نقسم، نضرب، نطرح، نقارن، ننزل.',
      content: (
        <>
          <SlideHead tag="مثالٌ منْ واقعِ الحياةِ، ص ١٥" kind="rule">القسمةُ بدونِ باقٍ</SlideHead>
          <Cols>
            <QCol>
              <QText><BookLabel>المُتْحَفُ العِلميُّ:</BookLabel> كمْ مقْعَدًا يحتاجُ إليهِ طلَّابُ ومعلِّمُو الصَّفِّ الرَّابعِ؟</QText>
              <Solution>
                <Step hl={['n0']}><BookLabel>الخُطوةُ ١:</BookLabel> نُقسِّمُ العشراتِ: كمْ ٢ في ٣؟ ١</Step>
                <Step hl={['n1']}><BookLabel>الخُطوةُ ٢:</BookLabel> نضربُ: <Eq>٢ × ١ = ٢</Eq></Step>
                <Step hl={['n2']}>نطرحُ: <Eq>٣ − ٢ = ١</Eq>، ونُقارنُ: ١ أقلُّ منْ ٢</Step>
                <Step hl={['n3']}><BookLabel>الخُطوةُ ٣:</BookLabel> نُنزِلُ الآحادَ، فتصبحُ ١٠</Step>
                <Step hl={['n4']}><BookLabel>الخُطوةُ ٤:</BookLabel> نُقسِّمُ الآحادَ: <Eq>١٠ ÷ ٢ = ٥</Eq></Step>
                <Step hl={['n5']}>نضربُ: <Eq>٢ × ٥ = ١٠</Eq></Step>
                <Step hl={['n6']}>نطرحُ: <Eq>١٠ − ١٠ = ٠</Eq></Step>
                <Step kind="ans" label="يحتاجونَ إلى">١٥ مقعدًا</Step>
              </Solution>
            </QCol>
            <LongDiv a={30} d={2} byHl />
          </Cols>
        </>
      ),
    },
    {
      sec: 'explain', min: 5,
      notes: 'الباقي ٢ أقل من ٤، فنتوقف. ثمن القصة أكثر قليلًا من ١٨ ريالًا.',
      content: (
        <>
          <SlideHead tag="مثالٌ منْ واقعِ الحياةِ، ص ١٦" kind="rule">القسمةُ معَ باقٍ</SlideHead>
          <Cols>
            <QCol>
              <QText><BookLabel>نُقودٌ:</BookLabel> دفعَ عبدُالكريمِ ٧٤ ريالًا لشراءِ ٤ قِصصٍ لهَا الثَّمَنُ نفسُه، فما ثمنُ القِصَّةِ الواحدةِ؟</QText>
              <Solution>
                <Step hl={['n0']}><BookLabel>الخُطوةُ ١:</BookLabel> نُقسِّمُ العشراتِ: كمْ ٤ في ٧؟ ١</Step>
                <Step hl={['n1']}>نضربُ: <Eq>٤ × ١ = ٤</Eq></Step>
                <Step hl={['n2']}>نطرحُ: <Eq>٧ − ٤ = ٣</Eq>، ونُقارنُ: ٣ أقلُّ منْ ٤</Step>
                <Step hl={['n3']}><BookLabel>الخُطوةُ ٢:</BookLabel> نُنزِلُ ٤، فتصبحُ ٣٤</Step>
                <Step hl={['n4']}>نُقسِّمُ الآحادَ: كمْ ٤ في ٣٤؟ ٨</Step>
                <Step hl={['n5']}>نضربُ: <Eq>٨ × ٤ = ٣٢</Eq></Step>
                <Step hl={['n6']}>نطرحُ: <Eq>٣٤ − ٣٢ = ٢</Eq>، الباقِي ٢</Step>
                <Step kind="ans" label="ثمنُ القصَّةِ">أكثرُ قليلًا منْ ١٨ ريالًا</Step>
              </Solution>
            </QCol>
            <LongDiv a={74} d={4} byHl />
          </Cols>
        </>
      ),
    },
    {
      sec: 'explain', min: 3,
      notes: 'النموذج من الكتاب يبين أن ٧٤ ÷ ٤ أكثر قليلًا من ١٨.',
      content: (
        <>
          <SlideHead tag="تَذَكَّرْ، ص ١٦" kind="rule">نتحقَّقُ منَ الإجابةِ</SlideHead>
          <Cols>
            <QCol>
              <Card kind="rule">للتَّحقُّقِ مِنَ الإجابةِ، اضرِبِ النَّاتجَ في المقسُومِ عليهِ. ثمَّ اجْمَعِ الباقيَ.</Card>
              <Solution>
                <Step>نضربُ: <Eq>١٨ × ٤ = ٧٢</Eq></Step>
                <Step>نجمعُ الباقيَ: <Eq>٧٢ + ٢ = ٧٤</Eq></Step>
                <Step kind="ans" label="الإجابةُ صحيحةٌ">٧٤ هوَ المقسومُ</Step>
              </Solution>
            </QCol>
            <DivGroups a={74} d={4} />
          </Cols>
        </>
      ),
    },
    clipSlide(<IntroClip />, 'المقطع: ٨٧ ÷ ٥ (مثال غير أمثلة الكتاب).'),
    askSlide('elab', 'نقسمُ ٥٢ على ٣', [['كمْ ٣ في ٥؟', ['١', '٢', '٣'], '١'], ['نُنزِلُ ٢، فتصبحُ ٢٢. كمْ ٣ في ٢٢؟', ['٧', '٨', '٦'], '٧'], ['ما الباقي؟', ['١', '٢', '٤'], '١']], 'نعمل معًا: اختر طالبًا بالعجلة.'),
    {
      sec: 'check', min: 6,
      notes: 'كل ضغطة قطعة: رقم الناتج، ثم الضرب، ثم الطرح، ثم الإنزال. آخر ضغطة التحقق.',
      content: (
        <QuestionGroup source={CHECK} instruction={DIVIDE} cols={4} time={240}>
          <QCard n={1}><LongDiv a={26} d={2} place check /></QCard>
          <QCard n={2}><LongDiv a={59} d={5} place check /></QCard>
          <QCard n={3}><LongDiv a={61} d={2} place check /></QCard>
          <QCard n={4}><LongDiv a={86} d={3} place check /></QCard>
        </QuestionGroup>
      ),
    },
    {
      sec: 'check', min: 2,
      notes: 'نقرأ المسألة معًا، ثم نحلها خطوة خطوة.',
      content: (
        <QuestionSlide
          source={CHECK} n={5} chart={null} time={120}
          question="هلْ يُمكِنُ أنْ يَعتَنِيَ ٤ عمَّالٍ بـِ ٨٥ حيوانًا، بشرطِ أن يعْتنِي كلُّ عاملٍ بالعددِ نفسِهِ مِن الحيواناتِ؟ فَسِّرْ إجابتَكَ."
          hint="ماذا يجبُ أنْ يكونَ الباقي؟"
          steps={[
            { text: <>نقسمُ: <Eq>٨٥ ÷ ٤ = ٢١</Eq> والباقي ١</> },
            { text: 'لا؛ لأنَّ حيوانًا واحدًا يبقَى.', kind: 'ans', label: 'إِجَابَةٌ مُقْتَرَحَةٌ' },
          ]}
        />
      ),
    },
    {
      sec: 'check', min: 2,
      notes: 'اطلب من طالبين أن يشرحا بكلماتهما.',
      content: (
        <QuestionSlide
          source={CHECK} n={6} tags={[{ kind: 'warn', text: 'تَحَدَّثْ' }]} chart={null}
          question="لماذَا يكونُ الباقِي دائمًا أقلَّ مِنَ المقسومِ عليهِ؟"
          hint="ماذا نفعلُ لوْ بقيَ ٤ ونحنُ نقسمُ على ٤؟"
          steps={[{ text: 'لأنَّهُ لوْ ساواهُ أوْ زادَ عليهِ، لأمكنَ أنْ نُضيفَ واحدًا إلى كلِّ مجموعةٍ.', kind: 'ans', label: 'إِجَابَةٌ مُقْتَرَحَةٌ' }]}
        />
      ),
    },
    {
      sec: 'practice', min: 5,
      notes: 'في السؤال ١٠: ٤ أصغر من ٥، فنقسم ٤٢ كلها، ونكتب ٨ فوق منزلة الآحاد.',
      content: (
        <QuestionGroup source={PRACTICE} instruction={DIVIDE} cols={4} time={240}>
          <QCard n={7}><LongDiv a={28} d={2} place check /></QCard>
          <QCard n={8}><LongDiv a={48} d={4} place check /></QCard>
          <QCard n={9}><LongDiv a={73} d={7} place check /></QCard>
          <QCard n={10}><LongDiv a={42} d={5} place check /></QCard>
        </QuestionGroup>
      ),
    },
    {
      sec: 'practice', min: 1,
      notes: 'واجب: يحله الطلاب في البيت. الحل هنا للمراجعة.',
      content: (
        <QuestionGroup source={PRACTICE} home instruction={DIVIDE} cols={4}>
          <QCard n={11}><LongDiv a={93} d={3} place check /></QCard>
          <QCard n={12}><LongDiv a={84} d={4} place check /></QCard>
          <QCard n={13}><LongDiv a={77} d={3} place check /></QCard>
          <QCard n={14}><LongDiv a={99} d={4} place check /></QCard>
        </QuestionGroup>
      ),
    },
    {
      sec: 'practice', min: 2,
      notes: 'السؤال عن الباقي، لا عن الناتج.',
      content: (
        <QuestionSlide
          source={PRACTICE} n={15} chart={null} time={120}
          question="يُوصِّلُ مطعمٌ ٧٥ وجبةً غذائيَّةً إلى الزَّبائنِ باستعمالِ ٧ سيَّاراتٍ. إذا وَزَّعتْ كلُّ سيَّارةٍ العددَ نفسَهُ مِن الوجباتِ، فكمْ يتَبقَّى منَ الوجباتِ التي لا يمكنُ توزيعُها؟"
          hint="هلِ السؤالُ عنِ الناتجِ أمِ الباقي؟"
          steps={[
            { text: <>نقسمُ: <Eq>٧٥ ÷ ٧ = ١٠</Eq> والباقي ٥</> },
            { text: '٥ وجباتٍ', kind: 'ans', label: 'يتبقَّى' },
          ]}
        />
      ),
    },
    {
      sec: 'practice', min: 2,
      notes: 'الباقي ٢ كيلومتر تحتاج إلى جزء من ساعة أخرى.',
      content: (
        <QuestionSlide
          source={REAL} n={16} chart={null} time={120}
          intro="علومٌ: تعيشُ على الأرضِ حشراتٌ متنوِّعةٌ."
          question={<><BookLabel>القِيَاسُ:</BookLabel> تبلغُ سرعةُ حشرةٍ ٣ كيلُومتراتٍ في السَّاعةِ. إذَا قطعتْ ٣٢ كيلومترًا، فكمْ ساعةً استغرقَتْ؟</>}
          hint="ماذا يعني الباقي في هذهِ المسألةِ؟"
          steps={[
            { text: <>نقسمُ: <Eq>٣٢ ÷ ٣ = ١٠</Eq> والباقي ٢</> },
            { text: 'الباقي يحتاجُ إلى جزءٍ منْ ساعةٍ أخرَى' },
            { text: '١٠ ساعاتٍ وجزءًا منَ الساعةِ', kind: 'ans', label: 'استغرقتْ' },
          ]}
        />
      ),
    },
    {
      sec: 'hot', min: 2,
      notes: 'لها إجابات كثيرة: أي عدد من مضاعفات ٤ نضيف إليه ١، مثل ١٣ و١٧ و٢١ و٢٥.',
      content: (
        <QuestionSlide
          source={HOT} n={17} chart={null} time={120}
          question={<><BookLabel>مَسْأَلَةٌ مَفْتوحَةٌ:</BookLabel> اُكْتُبْ عددًا مِن رقميْنِ يكونُ باقِي قسمتِه علَى ٤ يساوِي ١</>}
          hint="ما عددٌ ينقسمُ على ٤ بلا باقٍ؟"
          steps={[
            { text: <>نختارُ عددًا بلا باقٍ: <Eq>٥ × ٤ = ٢٠</Eq></> },
            { text: <>نُضيفُ ١: <Eq>٢٠ + ١ = ٢١</Eq></> },
            { text: '٢١', kind: 'ans', label: 'إِجَابَةٌ مُقْتَرَحَةٌ' },
          ]}
        />
      ),
    },
    {
      sec: 'hot', min: 3,
      notes: 'الناتج ١١ عند الاثنين، والفرق في الباقي.',
      content: (
        <QuestionSlide
          source={HOT} n={18} time={120}
          chart={<Cols even><DivWork name="سامِي" a={46} d={4} q="11" rows={[]} rest={0} /><DivWork name="عبدُ المحسنِ" a={46} d={4} q="11" rows={[]} rest={2} /></Cols>}
          question={<><BookLabel>اِكْتَشِفِ الخطأَ:</BookLabel> قَامَ سامِي وعبدُ المحسنِ بإجراءِ عمليةِ القسمةِ ٤٦ ÷ ٤، كما هوَ مُبيّنٌ أدناهُ. فأيُّهمَا كانَتْ إجابتُه صحيحةً؟ فَسِّرْ إجابَتكَ.</>}
          hint="كيفَ نتحقَّقُ منَ القسمةِ؟"
          steps={[
            { text: <>نضربُ: <Eq>١١ × ٤ = ٤٤</Eq></> },
            { text: <>نجمعُ الباقيَ: <Eq>٤٤ + ٢ = ٤٦</Eq></> },
            { text: 'عبدُ المحسنِ؛ لأنَّ سامي لمْ يكتبِ الباقيَ.', kind: 'ans', label: 'إِجَابَةٌ مُقْتَرَحَةٌ' },
          ]}
        />
      ),
    },
    {
      sec: 'hot', min: 2,
      notes: 'يكتب الطلاب في الدفتر، ثم يقرأ اثنان ما كتباه.',
      content: (
        <QuestionSlide
          source={HOT} n={19} tags={[{ kind: 'warn', text: 'اُكْتُبْ' }]} chart={null}
          question="حينَمَا تَقْسِمُ عددًا علَى ٦، فهلْ يمكنُ أنْ يكونَ الباقِي ٦؟ فَسِّرْ إجابَتَكَ."
          hint="هلْ نقدرُ أنْ نُوزِّعَ ٦ على ٦ مجموعاتٍ؟"
          steps={[{ text: 'لا؛ لأنَّ الباقيَ أقلُّ منَ المقسومِ عليهِ. لوْ بقيَ ٦ لزادَ الناتجُ واحدًا.', kind: 'ans', label: 'إِجَابَةٌ مُقْتَرَحَةٌ' }]}
        />
      ),
    },
    mindSlide(<>القسمةُ<br />معَ باقٍ</>, [{ cap: 'أوَّلًا', text: 'أقسمُ العشراتِ، ثمَّ أضربُ وأطرحُ وأُقارنُ' }, { cap: 'ثانيًا', text: 'أُنزِلُ الآحادَ وأقسمُ' }, { cap: 'الباقي', text: 'أقلُّ منَ المقسومِ عليهِ' }, { cap: 'تحقَّقْ', text: 'الناتجُ × المقسومُ عليهِ + الباقي' }]),
    exitSlide('أقسم وأتحقق', [['٢٤ ÷ ٢ = ؟', ['١٢', '١١', '٢٢'], '١٢'], ['٣٥ ÷ ٣ = ؟', ['١١ والباقي ٢', '١٢', '١١ والباقي ٣'], '١١ والباقي ٢'], ['٦٧ ÷ ٤ = ؟', ['١٦ والباقي ٣', '١٥ والباقي ٧', '١٦ والباقي ١'], '١٦ والباقي ٣']]),
    endSlide,
  ],
});
