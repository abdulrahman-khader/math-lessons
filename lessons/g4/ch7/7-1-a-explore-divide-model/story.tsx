import { Crate, Item, SBag, STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/*
 * القصة التي تفتح الدرس (أولاد فقط): ٤٢ كرة (٤ أكياس في كل كيس ١٠، وكرتان) نوزعها على ٣ صناديق.
 * بعد كيس لكل صندوق يبقى كيس. تتوقف عند السؤال بلا جواب، وأرقامها غير أرقام الكتاب والمقطع.
 */

function scene(t: number, s: StoryTalk) {
  const put = (i: number) => tw(t, 20 + i * 0.7, 21 + i * 0.7);
  const boxes = [480, 660, 840];
  return (
    <StoryStage
      t={t}
      s={s}
      board="كَمْ كُرَةً فِي كُلِّ صُنْدُوقٍ؟"
      boardAt={30}
      salem={[[24, 'think'], [30, 'think']]}
      khalid={[[16, 'idea'], [30, 'think']]}
      bubbles={[
        [16, 23, 'boy2', 'كِيسٌ لِكُلِّ صُنْدُوقٍ!'],
        [24, 29.5, 'boy', 'بَقِيَ كِيسٌ وَكُرَتَانِ!'],
      ]}
    >
      {boxes.map((x, i) => (
        <Crate key={x} x={x} y={368} n={0} color="#8B5A2B" op={tw(t, 9 + i * 0.4, 10 + i * 0.4)} />
      ))}
      {[0, 1, 2, 3].map((i) => {
        const m = i < 3 ? put(i) : 0;
        const from = 430 + i * 120;
        // الكيس الباقي يبتعد عن الصناديق إلى جانب الكرتين
        const x = i < 3 ? from + (boxes[i] - from) * m : from + 160 * tw(t, 22.5, 23.5);
        return <SBag key={i} x={x} y={222 + 84 * m} color="#1F6FD1" kind="ball" n={10} label="١٠" s={0.62} op={tw(t, 1 + i * 0.4, 1.8 + i * 0.4)} />;
      })}
      {[0, 1].map((i) => (
        <g key={i} opacity={tw(t, 3, 4)}><Item kind="ball" cx={1040 + i * 44} cy={232} color="#1F6FD1" r={17} /></g>
      ))}
      <STag x={700} y={440} w={250} h={56} size={30} color="#534AB7" op={tw(t, 4, 5)}>
        {'الْكُرَاتُ: ٤٢'}
      </STag>
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={37}
    scene={scene}
    lines={[
      [0, 'n', 'عِنْدَ سَالِمٍ وَخَالِدٍ **٤٢** كُرَةً: **٤** أَكْيَاسٍ فِي كُلِّ كِيسٍ **١٠**، وَكُرَتَانِ'],
      [9, 'n', 'يُرِيدَانِ أَنْ يُوَزِّعَاهَا بِالتَّسَاوِي عَلَى **٣** صَنَادِيقَ'],
      [16, 'boy2', 'خَالِدٌ: نَضَعُ كِيسًا فِي كُلِّ صُنْدُوقٍ'],
      [24, 'boy', 'سَالِمٌ: بَقِيَ كِيسٌ وَكُرَتَانِ! مَاذَا نَفْعَلُ؟'],
      [30, 'n', 'كَمْ كُرَةً فِي كُلِّ صُنْدُوقٍ؟ وَكَيْفَ نُوَزِّعُ الْكِيسَ الْأَخِيرَ؟'],
    ]}
  />
);
