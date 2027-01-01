# Math lessons — Claude guide

Interactive smartboard presentations for Saudi elementary math lessons (Arabic, RTL). One shared engine in `src/engine/`, one content file per lesson in `lessons/`. Each lesson builds into one HTML file in `dist/` (its mp3 voices go to shared files in `dist/audio/`, downloaded in the background after the lesson opens, so lessons open fast), published on GitHub Pages. The teacher runs it in a current browser on their Mac, projected over HDMI with a fast connection: offline use and old smartboard browsers are not requirements.

**New design (v2):** lessons are moving to the new design (`meta.design: 'v2'`). Before converting or building any lesson, read `DESIGN.md` and follow it: layout, sizes, colours, answers, pictures, full-screen moments, the phone remote, and the conversion checklist.

## Commands

- `npm run dev -- 3-4`: dev server for the lesson whose path contains `3-4`
- `npm run build`: build every lesson to `dist/<grade>-<lesson>.html` (`npm run build -- 3-4` builds one)
- `npm test`: typecheck, RTL CSS check, build, then the Playwright checks, **only for what changed** since `origin/main` (lessons whose folder changed; when the engine, tests or scripts changed, also a sample of varied lessons and the stars/remote/classes checks). `npm test -- 3-4 6-2` tests chosen lessons. A few minutes.
- `npm run test:all`: every lesson and every check (~9 min). The teacher wants publishing fast but never broken: before a push run `npm test` (what changed plus a sample of lessons); keep `test:all` for large engine changes (layout, steps, stars), before the push.
- GitHub (`scripts/ci-build.mjs`) rebuilds only the lessons that changed on top of the last deploy kept in the Actions cache (everything when the engine changes), then the same `scripts/test.mjs` checks what changed against that full build; the deploy waits for it, so nothing broken reaches the site.
- The published site is locked with a password: after the tests' build, `scripts/lock.mjs dist site` encrypts every page (`x.html` becomes a small password page, the content goes to `x.bin`), with the repository secret `SITE_PASSWORD` that the teacher sets himself. Without it nothing is published. A device remembers the key in `localStorage['site-key']`. To change it he runs `gh secret set SITE_PASSWORD`, then the workflow runs again. Never ask for or print the password; `dist/` on this Mac stays unlocked.
- `npm run build -- 3-4 6-2` builds lessons matching any filter (`=g4/ch3/3-4-line-graphs` for an exact path; quote it in zsh). Builds run in parallel processes.
- Shift+Space reveals every step of the current slide at once (teacher shortcut; the tests use it). Tests run with reduced motion, so every reveal animation must respect `prefers-reduced-motion`.
- `npm run shots -- 3-4 [slide numbers]`: screenshot slides into `shots/` with every step revealed. Look at these before calling a lesson done.
- `npm run clip-shots -- 3-4 [seconds]`: screenshot the lesson idea clip at given seconds (default every 5 s) into `shots/<lesson>/clip-<s>.png`.

Playwright drives the **installed Chrome** (`channel: 'chrome'`). Windows blocks the Chromium build Playwright downloads. Running it may need the command sandbox disabled.

## Layout

```
src/engine/            shared engine, imported as '@engine'
  LessonApp.tsx        stage, header, footer, navigation, keyboard, teams, saved state
  stars.ts             star of the week: star/mistake log shared by all lessons, week Thursday–Wednesday, ranks
  StarsApp.tsx         dist/stars.html (entry stars.html → stars-main.tsx): the star of the week screen, opened only inside the record page (`stars.html#board/<tab>`); without the hash it goes to `record.html#week`
  context.tsx          slide scope: step reveal order, highlight keys, hint state
  components/          Chart, DragChart, TrendExplorer, QuestionSlide, MCQ, Steps, Layout, Wheel, Timer, Pen, Home, Clip
  styles/core.css      all styles (logical properties only)
  digits.ts            num(), digits(): the only way numbers reach the screen
lessons/g4/ch3/3-4-line-graphs/
  lesson.tsx           defineLesson({ meta, sectionDesc, slides })
  charts.ts            defineChart(...) data, validated when the lesson loads
  clip.tsx             IntroClip: the short animated clip explaining the lesson idea
tests/lesson.spec.ts   runs against every dist/*.html
tests/remote.spec.ts   phone remote end to end (iPad + phone contexts) over tests/relay.ts
tests/stars.spec.ts    star of the week: week boundary, ranking, board, wheel
```

## Writing a lesson

- Copy the closest existing lesson folder. Import everything from `'@engine'`.
- Book questions use `<QuestionSlide source="تأكَّدْ · ص ٨٨" n={1} ... />`. Copy the question text **exactly** from the book, diacritics included. `meta.bookQuestions` must equal the number of questions in the book; a test checks that 1..N are all present, in order.
- Solutions are `steps`. Each step can highlight parts of the chart with `hl` keys: `title`, `xaxis`, `yaxis`, `line`, `pts`, and per position `p{i}` (point/bar), `v{i}` (value badge), `x{i}` (x label), `g{i}` (vertical guide), `h{i}` (horizontal guide). Mark the answer `kind: 'ans'`. Do not add `kind: 'warn'` (common-mistake) steps; the teacher removed them.
- When the book asks the class to collect data (a survey, or drawing cubes from a bag) and leaves the table empty, show it empty with `<LiveTally id=… head=… rows=… />`: the class fills it on the board or from the phone, tables with the same `id` share their marks across slides. Never fill in data from the solutions book, and give such questions `steps={[]}`. Question text is only what the book prints: no added instructions in brackets.
- Second term, grade 4: book exercises that only repeat the same skill are marked homework (`tags={[{ kind: 'warn', text: 'واجب' }]}` on a question, `home` on a `QuestionGroup`), in book order with their solutions, so the class does fewer questions. Written division uses `<LongDiv place check />` (each quotient digit over its place, then the check line).
- Grade 2 (`g2-` ids): questions the book stacks under one chart or instruction go on one slide with `<BookGroup source intro qs={[{ n, question, steps, tag? }]} chart />`, in book order. In the new design it shows one question large at a time with a strip of all the question numbers underneath, each filling with its answer (design D, chosen by the teacher). «أتحدث» questions that the book sets apart after a line stay on their own slide. Book pages of many small exercises use the drill blocks (`SentenceCard`, `SumCard`, `DominoCard`, `TriangleCard`… in `BookDrill.tsx`) inside `Grid`.
- `MCQ`: `answer` must be one of `options` verbatim. TypeScript rejects anything else.
- Chart values come from the book or the teacher's guide. `defineChart` throws if a value is off the axis or label/value counts differ.
- Verify every calculation by hand before writing it into a step.
- Every lesson has a **lesson idea clip** (`clip.tsx` → `IntroClip`) as the last slide of the explain section (after the rule and the book's worked example, before «نعمل معًا»), under `<SlideHead tag="مقطع قصير" kind="rule">الفكرة في دقيقة</SlideHead>`, with `sec: 'explain'`. It confirms the explanation with its **own** example: never the book's numbers, and never data from the lesson's engage, explore or book questions, so it repeats or gives away nothing. It runs 35–55 s, and is a pure function of time: `<Clip duration captions scene={(t) => …} />`, drawn in a 1400×520 SVG with the helpers `tw`, `fade`, `lerp`, `ClipTitle`, `SvgEq` (equations laid out right to left), `Cube`, `Person`, `ClipCard`, `SvgFrac`, `sector`. Captions mark emphasis with `**…**`. It starts only when the teacher presses play (big button on the scene, the bar, or the phone), pauses when the teacher leaves the slide, and the phone remote gets play/pause/restart automatically. Review it with `npm run clip-shots`.
- **Opening story** (`story.tsx` → `StoryClip`, `storySlide(...)` right after the engage slide): a short cartoon with two boys only (سالم and خالد, `StoryStage`/`Story` from `Cartoon.tsx`) that poses the lesson's problem and stops on the question without the answer. Its situation and numbers differ from the book's «استعد» and from the idea clip. Voices: `story-narration.json` (one diacritized line per entry; the speaker comes from `lines`: `n` narrator, `boy` سالم, `boy2` خالد). Equations drawn in SVG use `BoardRow`/`SvgEq` (one piece per part), never one mixed text, because Safari reorders it. A line that mixes words with an equation inside a clip uses `<SvgLine x y>نجمع: ٨١ + ٢٧٠ = ٣٥١</SvgLine>`, never a plain `<text>`.
- **Hands-on tool slide** after the story («نُجَرِّبُ مِثَالًا آخَرَ»): an engine explorer (`Fingers`, `SubBlocks` (subtraction with regrouping; the teacher changes every digit), `DivExplorer` (division with tens and ones shared into dashed groups, like the grade 4 book; `DivModel` is the same picture driven by steps `hl: m0…m3`, `DivGroups` the finished picture, `ClipDiv` inside a clip), `CountOnChart`, `RegroupExplorer add/addOnes`, `RoundExplorer`, `ArrayExplorer`, `ZerosExplorer`, `SplitArray`, `MakeTen`, `Rewind`, `GuessTable`, `ReasonCheck`, `AreaExplorer`) with its **own** example, different from the story and the book, so the first slides never repeat one example.
- **Book look** (`meta.look: 'book'`, trial on g2 6-9): question slides drawn like the book page (`BookPage.tsx`: `BookTab`, `BookLine`, `BookRow`, `BookText`, `BookReady`…), one book row per slide, blanks without boxes or «؟» because the teacher and students write on the projected (not smart) whiteboard with real markers; the answer appears green in its place. `<WritePage />` is an empty slide for writing, and the W key, the ⋯ menu or «الكتابة» on the phone cover any slide with a white page (`.whiteboard`); next/back only closes it.
- **Time**: each slide keeps its suggested `min`; the engine scales them so the lesson totals `meta.minutes` (45), and the phone shows each slide's share next to the real clock.
- **Talking digits clip** (6-4, 6-6, 6-7 grade 2): `<DigitsClip examples={[[78, 5], …]} />` builds its lines, timing and voices from the numbers (two problems without regrouping, then two with). Its voices cover every digit: `npm run voice -- --digits`.
- Narrated clips: `narration.json` next to `clip.tsx` holds the spoken text for each caption (fully diacritized, numbers and symbols as words). `npm run voice -- --voiced` generates the mp3s into `voice/` with ElevenLabs (key and voice in `.env.local`, never committed) and wires `voice={voice}` into the clip; only changed sentences are regenerated. Each mp3 is made louder with ffmpeg (`brew install ffmpeg`) for laptop speakers, marked `loud` in `manifest.json`. The clip waits for a sentence to finish before moving to the next caption. Voiced lessons are listed in `VOICED` in `scripts/voice.mjs`.
- Each slide's `notes` are teacher notes, shown in teacher mode. `min` is suggested minutes; the slides should add up to roughly the lesson length.

## Writing the content

The book's own text (questions, intro lines, «أتحدث» prompts) is copied exactly and never edited. Everything we write ourselves (steps, hints, answers, labels, feedback, teacher notes) follows these rules.

- **Diacritics.** Grade 2: everything students read is fully diacritized, like the book. Grade 4: diacritize every word a child could misread (case endings on nouns in answers, shadda, tanwin). Teacher notes need none.
- **Voice.** Steps and hints speak as the class solving together: first person plural («نقرأُ، نجمعُ، نطرحُ»). Never commands to one child («ابدأ، اقرأ، ابحث»). A hint is best a question that points at the idea: «ماذا تعني كلمةُ «المجموع»؟», not the method spelled out.
- **One idea per step**, short enough to read at a glance (about 6 words, one line). Order: read from the picture or chart → choose the operation and say why → the equation in `<Eq>` → the answer.
- **The answer is only the answer.** It answers exactly what the question asks, in the question's words: «الفراولةُ», «٢١ طالبًا». No reasons, no brackets; the reason goes in the step before it. A number answer always carries its unit, with correct Arabic counting (١ طالبٌ، ٢ طالبانِ، ٣–١٠ طلابٍ، ١١+ طالبًا).
- **Every part the question asks for is an answer.** If it asks for an expression and a sentence, both steps are `kind: 'ans'`, so both fill an answer box.
- **Explain/talk questions** («أتحدث», «كيف…», «لماذا…») have no single answer: give a short model answer, at most two lines, as a sample the class can compare with, not as the only correct wording.
- **Feedback says why.** Right: name the reason («صحيحٌ! لا توجدُ إشارةُ =»). Wrong: kind and specific about what to look at («ليست جملةً: ابحثْ عن إشارةِ =»), never just «خطأ».
- **Labels and captions** are nouns, not sentences («العبارةُ العدديَّةُ», «البقراتُ»); no punctuation at the end.
- **Words a child knows.** Use the book's own terms for math ideas (عبارة عددية، تمثيل بالأعمدة، إشارات العدّ) and everyday words for the rest. No new terms the book has not taught yet.
- **Arabic punctuation**: «،» «؛» «؟» and «…» quotes; no English commas or question marks.
- **Teacher notes** (`notes`) are for the teacher only: what to ask, what mistake to watch for, how to use the board. One or two sentences.

## Motion and sound

- **Motion** (the `motion` package) is used where it beats CSS: the answer filling its box (spring pop), cards that need an exit animation (star/mistake card), layout changes (star ranking, podium) and slide changes. Simple fades, the progress fill and hover states stay in CSS. Motion's `x` is physical: go through the shared RTL helper so "forward" moves toward the left. Everything respects `prefers-reduced-motion`.
- **One motion style everywhere**: a short springy pop for answers, a quick fade-up for steps, nothing decorative.
- **Sound** (`sound.ts`, generated tones, mutable) only for moments the class should look up: an answer revealed, a multiple-choice right/wrong, a star or mistake, the timer's last seconds and its end. No sound on ordinary steps or slide changes; the same moment always makes the same sound.

## Arabic / RTL rules (enforced)

- **Digits**: all visible numbers are Arabic-Indic (٠–٩) with no thousands separator (٣٥٠٠). Write them that way in content. For computed numbers use `num()`/`digits()`; never `toLocaleString`. A test fails on any Western digit in visible text or SVG.
- **Logical CSS only**: `margin-inline-start`, `inset-inline-end`, `text-align: start`, never `left`/`right`/`margin-left`/etc. `npm run lint:css` checks CSS files and inline `style={{}}`.
- **No `letter-spacing`** on Arabic text; it breaks letter joining.
- **Tashkeel needs room**: keep generous `line-height` on quoted book text. Only use font weights that are bundled (Tajawal 500/700/800, Baloo Bhaijaan 2 700/800); synthetic bold looks wrong.
- **Charts**: the x-axis runs left to right like the book, so `.cs` sets `direction: ltr` inside SVG.
- **Equations**: wrap in `<Eq>`. It is bidi-isolated and reads right to left like the book: ١٥٠ − ١٢٥ = ٢٥.
- **Canvas text** sets `ctx.direction = 'rtl'` explicitly (see Wheel).
- **Keyboard**: ← next, → previous. Directional icons (`IconPrevRtl`/`IconNextRtl`) are drawn for RTL.
- **New libraries**: before adding one, check whether it renders text, assumes LTR for layout, keyboard or animation, or formats numbers. If it does any of these and can't be configured, wrap it or build the piece ourselves.

## Marks and star of the week

The teacher gives **marks (درجات)**, not stars (since the second term of ١٤٤٨; the files and storage keys still say `stars`). In the log (`stars.ts`) a mark is `d: 1` with `p` (1, 0.5 or 0); an event without `p` is an old star, worth 1, and weeks that hold no `p` keep the old ranking and record maths, so a finished term never changes. `w` says where it came from: `turn` (answer of the student the wheel picked: صحيحة ١، ناقصة ٠٫٥; the spin itself writes the turn with `p: 0`, so a missed answer counts without any button or label, on the screen or in the log), `group` (working with the group), `log` (added in «سجل الطالب»), `team` (old team stars), none (an extra mark). Every reader sums with `worth(e)`, never counts events. No star wording or icon anywhere in the interface except «نجم الأسبوع» (marks use `IconMark`). X (`d: -1`) is for misbehaviour only.

**Wheel turns last the whole week** (Thursday–Wednesday, across lessons and the stars page): `hadTurn(picks, …)` keeps a picked student out until every present student had a turn, then a new round starts by itself. An absent student keeps the turn. With teams on the wheel the teams alternate, but no student repeats before the others. Lists: «باقي دورهم هذا الأسبوع» and «أخذوا دورهم» on the phone. In a lesson the wheel closes by itself 2.5 s after the name shows; the answer is marked from the phone (pressing another answer replaces the first), and a right answer is also a point for the student's team. On the stars page the answer buttons are under the name.

**Groups**: the first team point (or answer) of a lesson gives every present student one `group` mark, once per lesson and day; the phone can cancel it. Winning gives no marks: «أظهر الفائز على الشاشة» only shows the podium.

**Ranking** of a week: marks + solved homework (from the record) − Xs − unexcused absences; equal totals share the place, and the top five (more with ties) are the stars. 3 Xs in a week exclude a student. The reward is a printed certificate (`record.html#cert`), never extra marks. The page opens on the current school week (Sunday to Saturday) and its number, 1–18, is written in words (`certWeek`, `ordinal`): weeks marked off are not counted, and a number the teacher corrects once carries on to the weeks after it. The teacher ticks whose certificates print (the week's stars are ticked at first; any student can be added). The teacher picks a design per grade under «غيّر الشكل» (`certStyle` in the record). Designs are SVG drawn in `certs.js` (typed by `certs.d.ts`): add one with `add(id, grade, name, () => art)` and it shows up by itself. Keep them white with thin lines (he prints weekly for three classes), and check new ones in Safari: no `word-spacing` on Arabic SVG text, Safari reorders the words; no gradient fill on text, his printer cuts letters off. The final certificate («الشهادات النهائية», `finals.ts` and `drawFinal`) goes to every student with both periods' totals: four levels from the sum of 120 (115, 110, 105), each with its own frame, emblem, colour, encouraging words and medals (4, 3, 2, 1); the mark is never printed on it, and he can change a student's level, and pick any design (the four or the weekly ones, `FN` in `certs.js` swaps their text) per grade and level. The teacher's name and signature come from the record settings and stay in the browser: never put them in the repo.

The phone's «الكشف» sheet (tools row, and «إعداد الحصة») records today for the chosen class: absence and excuse, homework, activity marks and bonus marks. It sends `{ c: 'record', r }` to the lesson, which writes the Mac's record with `applyRecord` (`record.ts`); the phone itself stores nothing. Absence is marked there (tap a name; once a day, tap again to undo; no button on the board). The log keeps every week forever (no pruning); «سجل الأسابيع» shows them, with a backup file to download and restore. «سجل الطالب» (or a tap on a name in the board) opens one student: a row per week, then the days of a week, each with marks, Xs, absence and the student's team name (saved with each press as `g`), and the totals. In a week's days the teacher adds 1–4 marks to a day or erases an X, with «تراجع». The board has the same 1–4 choice («درجات كل ضغطة», back to 1 at every open); marks of one press share `b`, so undo removes them together. Every mark or X is announced on screen (`StarCheer`, red for an X); a missed turn is not. The board opens with the counts hidden (`؟`) every time; the teacher shows them with «إظهار الدرجات». There is no separate star page in the index any more: the record page's «نجم الأسبوع» tab (`Weekly` in `RecordApp.tsx`) shows the winners as podium columns hidden until the teacher reveals them one by one, then the class list for giving marks and Xs (names in alphabetical order, totals and ranks shown as «؟» until «إظهار الدرجات»), and opens the class screen (board, podium, wheel, logs, class editing) over itself in an iframe of `dist/stars.html#board/<tab>`. Classes and marks live in one localStorage for the whole site, so the record, that screen and the lessons share them.

## Record sheet (كشف المتابعة)

**Two terms never mix:** marks are keyed by date and term id, so `termAt`/`weekInTerm` (`record.ts`) decide which term a week belongs to; the record, the star weeks and their logs show only the chosen term. In the lesson index each grade has a button per term: a lesson whose `meta.source` says «الجزء الثاني» is listed under the second term, everything else under the first.

`dist/record.html` (`record.html` → `record-main.tsx` → `RecordApp.tsx`; maths and storage in `record.ts`, the A4 papers in `RecordPapers.tsx`, own `styles/record.css`). Two periods, each 60: 40 classwork + 20 written exam typed by the teacher. The 40 is split equally over the period's school weeks (from Sunday), except holidays and weeks with nothing recorded; each week weighs attendance, participation, homework and tasks. Participation is marks ÷ (wheel turns + group lessons), at most full; a student who got no turn that week loses nothing (old star weeks: stars ÷ `starsFull`). A week without recorded homework gives full homework marks. Stars, mistakes and absences come from the star log; `localStorage['record']` adds excuses, homework, tasks, bonuses, exams and hand-written marks, all keyed by date. «سجّل الفترة» (per class) fixes the period's end at that day and shows the totals. «أعطِ الكل درجة» writes one classwork total for the whole class (or one student, from the total cell), spread over the ten squares, and registers the period. «زِد الجميع» (`addToAll`) adds marks to every student's classwork or exam, capped at 40 and 20 (no exam mark, no addition), and can be undone. Week cells are halves and always add up to the printed total. The star backup file includes the record. The first term's marks ship inside `record.html` encrypted (`sealed.ts`, `assets/term1.sealed.txt`): the key comes from the teacher's three random class ids, which exist only in his browser, so they are added once there and nobody else can read them. Never commit the ids or the plain file. The repo is public: never commit student, school or staff names; the teacher types the sheet's heading in its settings.

## Timetable and term plan (الجدول والخطة)

`dist/plan.html` (`PlanApp.tsx`, `styles/plan.css`) and the «اليوم» panel on the index (`today.ts`, bundled inline by `build.mjs`, no React). `plan-data.ts` holds the second term's curriculum distribution (western region), weeks and holidays; `plan.ts` spreads each week's lessons over the class's periods: the first periods take the lessons, the rest are «مراجعة وتطبيق», and a lesson lost to a holiday or marked «نكمله الحصة القادمة» pushes the following ones for that class only. Changes live in `localStorage['plan']` (in the backup file). The teacher's own timetable ships encrypted (`assets/table.sealed.txt`, same keys as `sealed.ts`): never commit the plain one. A lesson whose `meta.source` says «الجزء الثاني» is linked from the plan by grade and `code` (an exploration carries the `code` of the lesson it precedes, and its `shortTitle` starts with «استكشاف»).

## Phone remote

`src/engine/remote.ts`: the phone connects to the iPad through PeerJS (public signaling server 0.peerjs.com, no daily quota; its default config includes TURN). The iPad's PeerJS id is `<channel>h`. ntfy.sh is only a fallback when PeerJS can't connect; anonymous ntfy.sh allows **250 messages per day per IP**, and the teacher's devices may share this machine's IP, so never test against ntfy.sh in loops.

PeerJS is **not** bundled into lessons: `npm run build` copies `peerjs.min.js` into `dist/` and it's loaded on demand when the remote starts. Evaluating it starts WebRTC, which froze this Windows machine's browser for ~7 s and would delay every lesson load.

Tests run hermetically: `tests/relay.ts` starts a local ntfy-compatible relay and a local PeerJS server, and pages get `localStorage['remote:relay']` / `['remote:peer']`. Debug log: `localStorage['remote:debug'] = '1'`.

## Done means

`npm test` passes (and `npm run test:all` before pushing a large engine change) (no errors, no overflow at 1600×900 with hint open and with all steps shown, Arabic digits only, all book questions present, no horizontal scroll at 375 px). After that, `npm run shots` reviewed by eye.
