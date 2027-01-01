import { BookCash, BookFill, BookPick2, BookSkip, BookTab, BookText, type HlKey, TimeRoom, WritePage, askSlide, defineLesson, endSlide, goalsSlide } from '@engine';

export default defineLesson({
  meta: {
    id: 'g2-7-0-ready',
    design: 'v2',
    look: 'book',
    code: '٧-٠',
    title: 'التَّهْيِئَةُ: النُّقُودُ وَالزَّمَنُ',
    shortTitle: 'تهيئة الفصل السابع',
    subject: 'الرياضيات',
    grade: 'الصف الثاني الابتدائي',
    chapter: 'الفصل السابع: القياس: النقود والزمن',
    source: 'الجزء الثاني، ص ٩',
    minutes: 45,
    idea: 'أَسْتَعِدُّ لِلْفَصْلِ السَّابِعِ: النُّقُودِ وَالزَّمَنِ.',
    bookQuestions: 4,
  },
  sectionDesc: {"engage": "نتذكر", "check": "الأسئلة ١–٤"},
  slides: [
    goalsSlide('أَسْتَعِدُّ لِلْفَصْلِ السَّابِعِ: النُّقُودِ وَالزَّمَنِ.', ["أَعُدُّ النُّقُودَ.", "أَعُدُّ قَفْزِيًّا خَمْسَاتٍ وَعَشَرَاتٍ.", "أَعْرِفُ أَشْيَاءَ تُخْبِرُنِي عَنِ الزَّمَنِ."]),
    askSlide('engage', 'نعد قفزيًّا', [["بَعْدَ ٣٠ فِي عَدِّ الْعَشَرَاتِ:", ["٣١", "٤٠", "٣٥"], "٤٠"], ["بَعْدَ ١٥ فِي عَدِّ الْخَمْسَاتِ:", ["١٦", "٢٥", "٢٠"], "٢٠"], ["١٠ + ٥ + ١ = ؟", ["١٦", "١٥", "٢٥"], "١٦"]], 'مراجعة سريعة قبل أسئلة التهيئة.'),
    {
      sec: 'check', min: 4,
      notes: 'نضع النقود على السبورة بالترتيب، ونعدّ مع الطلاب بصوت واحد، ثم اكشف خانة خانة.',
      content: (
        <>
          <BookTab kind="check" label="أَسْتَعِدُّ لِلْفَصْلِ" page="ص ٩" />
          <p className="bkinst">أَعدُّ، ثمَّ أَكتبُ المَجْمُوعَ:</p>
          <BookPick2 time={60} items={[{ n: 1, body: <BookCash v={[10, 10, 5, 1, 1]} total /> }]} />
        </>
      ),
    },
    {
      sec: 'check', min: 4,
      notes: 'نعد قفزيًّا بصوت واحد، وطالب يكتب العدد الناقص.',
      content: (
        <>
          <BookTab kind="check" label="أَسْتَعِدُّ لِلْفَصْلِ" page="ص ٩" />
          <BookPick2
            time={120}
            items={[
              { n: 2, title: 'أَعُدُّ قَفْزِيًّا خَمْسَاتٍ، وَأَمْلأُ الْفَرَاغَ:', body: <BookSkip v={[5, 10, 15, 20, 25, 30, 35, 40, 45]} blank={[3, 5, 7, 8]} /> },
              { n: 3, title: 'أَعُدُّ قَفْزِيًّا عَشَراتٍ، وَأَمْلأُ الْفَرَاغَ:', body: <BookSkip v={[10, 20, 30, 40, 50, 60, 70]} blank={[2, 3, 5, 6]} /> },
            ]}
          />
        </>
      ),
    },
    {
      sec: 'check', min: 3,
      notes: 'اسأل: أي شيء في الغرفة يخبرنا عن الوقت أو اليوم؟ كل ضغطة تحوّط واحدًا.',
      content: (
        <>
          <BookTab kind="check" label="أَسْتَعِدُّ لِلْفَصْلِ" page="ص ٩" />
          <BookText
            n={4} time={60} question="أَضَعُ دَائِرَةً حَوْلَ ثَلاثَةِ أَشْيَاءَ فِي الصُّورَةِ تُخْبِرُني عَنِ الزَّمَنِ."
            lines={[<BookFill hl={['n0' as HlKey]}>سَاعَةُ الْحَائِطِ</BookFill>, <BookFill hl={['n0' as HlKey, 'n1' as HlKey]}>التَّقْوِيمُ</BookFill>, <BookFill hl={['n0' as HlKey, 'n1' as HlKey, 'n2' as HlKey]}>الْمُنَبِّهُ</BookFill>]}
            side={<TimeRoom />}
          />
        </>
      ),
    },
    { sec: 'check', min: 2, notes: 'شريحة بيضاء لك: اكتب سؤالًا مشابهًا ليحله طالب. امسح قبل الشريحة التالية.', content: <WritePage /> },
    endSlide,
  ],
});
