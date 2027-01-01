import { ClipCash, Emo, STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): مع خالد ١٠ و١٠ و١٠ و٥ و٢ و٢، وسعر الكرة ٤٥. تتوقف عند السؤال بلا جواب. */
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="هَلْ يَكْفِي مَا مَعَ خَالِدٍ؟" boardAt={26} salem={[[15, 'idea']]} khalid={[[10, 'happy'], [26, 'think']]} bubbles={[[20, 26, 'boy', 'نَعُدُّ ثُمَّ نُقَارِنُ!']]}>
      <Emo x={960} y={320} size={130} op={tw(t, 0.5, 1.5)}>⚽</Emo>
      <STag x={960} y={430} w={180} h={60} size={34} color="#C62A1C" op={tw(t, 5.5, 6.3)}>{'٤٥ رِيَالًا'}</STag>
      <ClipCash v={[10, 10, 10]} x={820} y={245} s={1} gap={16} t={t} seen={(i) => tw(t, 10.5 + i * 0.4, 11 + i * 0.4)} />
      <ClipCash v={[5, 2, 2]} x={820} y={335} s={1} gap={16} t={t} seen={(i) => tw(t, 11.8 + i * 0.4, 12.3 + i * 0.4)} />
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'فِي مَحَلِّ الْأَلْعَابِ أَعْجَبَتْ خَالِدًا **كُرَةٌ**'],
      [5, 'n', 'سِعْرُهَا **٤٥** رِيَالًا'],
      [10, 'boy2', 'خَالِدٌ: هَذِهِ كُلُّ نُقُودِي'],
      [15, 'boy', 'سَالِمٌ: لَا تَسْتَعْجِلْ، نَعُدُّهَا أَوَّلًا'],
      [20, 'boy', 'سَالِمٌ: ثُمَّ **نُقَارِنُهَا بِالسِّعْرِ**'],
      [26, 'n', 'هَلْ يَكْفِي مَا مَعَ خَالِدٍ؟'],
    ]}
  />
);
