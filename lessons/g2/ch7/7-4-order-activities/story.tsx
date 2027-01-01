import { Emo, STag, Story, StoryStage, type StoryTalk, tw } from '@engine';
import voice from './story-voice';

/* القصة (أولاد فقط): اليوم الأربعاء، أمس لعبا الكرة، والرحلة غدًا. تتوقف عند السؤال بلا جواب. */
function scene(t: number, s: StoryTalk) {
  return (
    <StoryStage t={t} s={s} board="فِي أَيِّ يَوْمٍ الرِّحْلَةُ؟" boardAt={26} salem={[[15, 'happy'], [26, 'think']]} khalid={[[21, 'think']]} bubbles={[[21, 26, 'boy2', 'أَيُّ يَوْمٍ غَدًا؟']]}>
      {[['أَمْسِ', '⚽', 940, 10], ['الْيَوْمَ', '📖', 700, 5], ['غَدًا', '🚌', 460, 15]].map(([n, e, x, at]) => (
        <g key={n as string}>
          <STag x={x as number} y={250} w={200} h={60} size={36} color="#1F62B0" op={tw(t, at as number, (at as number) + 0.8)}>{n as string}</STag>
          <Emo x={x as number} y={350} size={110} op={tw(t, at as number, (at as number) + 0.8)}>{e as string}</Emo>
        </g>
      ))}
    </StoryStage>
  );
}

export const StoryClip = () => (
  <Story
    voice={voice}
    duration={32}
    scene={scene}
    lines={[
      [0, 'n', 'سَالِمٌ وَخَالِدٌ يَتَحَدَّثَانِ عَنْ أَيَّامِهِمَا'],
      [5, 'boy', 'سَالِمٌ: الْيَوْمَ **الْأَرْبِعَاءُ**، نَقْرَأُ قِصَّةً'],
      [10, 'boy2', 'خَالِدٌ: **أَمْسِ** لَعِبْنَا بِالْكُرَةِ'],
      [15, 'boy', 'سَالِمٌ: وَ**غَدًا** رِحْلَةُ الْمَدْرَسَةِ'],
      [21, 'boy2', 'خَالِدٌ: أَيُّ يَوْمٍ هُوَ غَدًا؟'],
      [26, 'n', 'فِي أَيِّ يَوْمٍ الرِّحْلَةُ؟'],
    ]}
  />
);
