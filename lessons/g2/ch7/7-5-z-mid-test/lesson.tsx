import { BookBuy, BookCash, BookClocks, BookHundred, BookPick2, BookTab, BookText, ClockIcon, Emoji, Part, Whistle, WritePage, askSlide, defineLesson, endSlide, goalsSlide } from '@engine';

export default defineLesson({
  meta: {
    id: 'g2-7-5-z-mid-test',
    design: 'v2',
    look: 'book',
    code: '٧-٥',
    title: 'اخْتِبَارُ مُنْتَصَفِ الْفَصْلِ السَّابِعِ',
    shortTitle: 'اختبار منتصف الفصل السابع',
    subject: 'الرياضيات',
    grade: 'الصف الثاني الابتدائي',
    chapter: 'الفصل السابع: القياس: النقود والزمن',
    source: 'الجزء الثاني، ص ٢٠–٢١',
    minutes: 45,
    idea: 'أُرَاجِعُ الدُّرُوسَ مِنْ ٧-١ إِلَى ٧-٥.',
    bookQuestions: 13,
  },
  sectionDesc: {"engage": "نتذكر", "check": "اختبار منتصف الفصل ١–٦", "practice": "مراجعة تراكمية ١–٧"},
  slides: [
    goalsSlide('أُرَاجِعُ الدُّرُوسَ مِنْ ٧-١ إِلَى ٧-٥.', ["أَعُدُّ النُّقُودَ وَأُقَارِنُهَا بِالسِّعْرِ.", "أُرَتِّبُ أَيَّامَ الْأُسْبُوعِ.", "أَقْرَأُ السَّاعَةَ الْكَامِلَةَ."]),
    askSlide('engage', 'نتذكر', [["٥٠ وَ١٠ وَ٥:", ["٦٠ رِيَالًا", "٦٥ رِيَالًا", "٥٦ رِيَالًا"], "٦٥ رِيَالًا"], ["بَعْدَ الْإِثْنَيْنِ:", ["الْأَحَدُ", "الْأَرْبِعَاءُ", "الثُّلَاثَاءُ"], "الثُّلَاثَاءُ"], ["فِي السَّاعَةِ الْكَامِلَةِ الطَّوِيلُ عِنْدَ:", ["١٢", "٦", "٣"], "١٢"]], 'مراجعة سريعة قبل الاختبار.'),
    {
      sec: 'check', min: 2,
      notes: 'يحل الطلاب في دفاترهم أولًا، ثم اكشف خانة خانة.',
      content: (
        <>
          <BookTab kind="check" label="اخْتِبَارُ مُنْتَصَفِ الْفَصْلِ، الدُّرُوسُ ١–٥" page="ص ٢٠" />
          <p className="bkinst">أسْتَعمِلُ الأَوْرَاقَ النَّقدِيَّةَ. أَعدُّ ثُمَّ أَكْتُبُ المَجْمُوعَ:</p>
          <BookPick2 time={60} items={[{ n: 1, body: <BookCash v={[50, 10, 10, 5]} total /> }]} />
        </>
      ),
    },
    {
      sec: 'check', min: 3,
      notes: 'نعد ثم نقارن بالسعر.',
      content: (
        <>
          <BookTab kind="check" label="اخْتِبَارُ مُنْتَصَفِ الْفَصْلِ، الدُّرُوسُ ١–٥" page="ص ٢٠" />
          <p className="bkinst">أَعُدُّ الأَوْرَاقَ النَّقْدِيَّةَ لِأَجِدَ قِيمَتَهَا. هَلْ يَكْفِي الْمَجْمُوعُ لِأَشْتَرِيَ الشَّيْءَ الْمُبَيَّنَ فِي الصُّورَةِ؟ أُحَوِّطُ الإِجَابَةَ الصَّحِيحَةَ، نَعَم أَوْ لا:</p>
          <BookBuy time={60} items={[{ n: 2, v: [50, 10, 5, 5], pic: <Emoji label="سيّارة">🚗</Emoji>, price: 65 }]} />
        </>
      ),
    },
    {
      sec: 'check', min: 3,
      notes: 'نبدأ بالأحد وننتهي بالسبت.',
      content: (
        <>
          <BookTab kind="check" label="اخْتِبَارُ مُنْتَصَفِ الْفَصْلِ، الدُّرُوسُ ١–٥" page="ص ٢٠" />
          <BookText n={3} time={120} question="أَكْتُبُ أَيّامَ الأُسْبُوعِ بالتَّرْتِيبِ مُبْتَدِئًا بِيَوْمِ الأَحَدِ:" lines={['الْأَحَدُ، الْإِثْنَيْنِ، الثُّلَاثَاءُ، الْأَرْبِعَاءُ', 'الْخَمِيسُ، الْجُمُعَةُ، السَّبْتُ']} />
        </>
      ),
    },
    {
      sec: 'check', min: 3,
      notes: 'العقرب القصير يخبرنا بالساعة.',
      content: (
        <>
          <BookTab kind="check" label="اخْتِبَارُ مُنْتَصَفِ الْفَصْلِ، الدُّرُوسُ ١–٥" page="ص ٢٠" />
          <p className="bkinst">أسْتَعْمِلُ <ClockIcon />، وأَكْتُبُ الوَقْتَ الَّذِي تُشِيرُ إليهِ السَّاعةُ:</p>
          <BookClocks kind="hour" time={90} items={[{ n: 4, h: 4, m: 0 }, { n: 5, h: 9, m: 0 }, { n: 6, h: 5, m: 0 }]} />
        </>
      ),
    },
    { sec: 'check', min: 2, notes: 'شريحة بيضاء لك: اكتب سؤالًا مشابهًا ليحله طالب. امسح قبل الشريحة التالية.', content: <WritePage /> },
    {
      sec: 'practice', min: 2,
      notes: 'نعد العشرات ثم الريالات.',
      content: (
        <>
          <BookTab kind="practice" label="مُرَاجَعَةٌ تَرَاكُمِيَّةٌ" page="ص ٢١" />
          <Part from={6}>
          <p className="bkinst">أسْتَعمِلُ النقود. أَعدُّ ثُمَّ أَكْتُبُ المَجْمُوعَ:</p>
          <BookPick2 time={60} items={[{ n: 1, body: <BookCash v={[10, 10, 10, 1, 1]} total /> }]} />
          </Part>
        </>
      ),
    },
    {
      sec: 'practice', min: 3,
      notes: 'المجموع أكبر بكثير من السعر.',
      content: (
        <>
          <BookTab kind="practice" label="مُرَاجَعَةٌ تَرَاكُمِيَّةٌ" page="ص ٢١" />
          <Part from={6}>
          <p className="bkinst">أَعُدُّ الأَوْرَاقَ النَّقْدِيَّةَ لِأَجِدَ قِيمَتَهَا. هَلْ يَكْفِي الْمَجْمُوعُ لِأَشْتَرِيَ الشَّيْءَ الْمُبَيَّنَ فِي الصُّورَةِ؟ أُحَوِّطُ الإِجَابَةَ الصَّحِيحَةَ، نَعَم أَوْ لا:</p>
          <BookBuy time={60} items={[{ n: 2, v: [50, 10, 5], pic: <Whistle />, price: 9 }]} />
          </Part>
        </>
      ),
    },
    {
      sec: 'practice', min: 3,
      notes: 'نعد كل مجموعة ثم نحوّط ما يساوي ١٠٠.',
      content: (
        <>
          <BookTab kind="practice" label="مُرَاجَعَةٌ تَرَاكُمِيَّةٌ" page="ص ٢١" />
          <Part from={6}>
          <p className="bkinst">أُحَوِّطُ الْمَجْمُوعَةَ الَّتِي تُسَاوِي ١٠٠ رِيَالٍ:</p>
          <BookHundred time={90} items={[{ n: 3, v: [10, 10, 10, 5, 5, 5, 5, 5] }, { n: 4, v: [50, 10, 10, 10, 10, 10] }]} />
          </Part>
        </>
      ),
    },
    {
      sec: 'practice', min: 3,
      notes: 'طالب لكل ساعة.',
      content: (
        <>
          <BookTab kind="practice" label="مُرَاجَعَةٌ تَرَاكُمِيَّةٌ" page="ص ٢١" />
          <Part from={6}>
          <p className="bkinst">أسْتَعْمِلُ <ClockIcon />، وأَكْتُبُ الوَقْتَ الَّذِي تُشِيرُ إليهِ السَّاعةُ:</p>
          <BookClocks kind="hour" time={90} items={[{ n: 5, h: 3, m: 0 }, { n: 6, h: 7, m: 0 }, { n: 7, h: 8, m: 0 }]} />
          </Part>
        </>
      ),
    },
    { sec: 'practice', min: 2, notes: 'شريحة بيضاء لك: اكتب سؤالًا مشابهًا ليحله طالب. امسح قبل الشريحة التالية.', content: <WritePage /> },
    endSlide,
  ],
});
