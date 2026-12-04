import { headingOf } from '../beats.ts';
import { LimitsScene } from './LimitsScene.tsx';
import { DemoScene, EndingScene, TitleScene } from './NoteScenes.tsx';
import { Heading } from './Obj.tsx';
import { BaselineOrigin, SheetsScene } from './SheetsScene.tsx';
import type { SceneProps } from './types.ts';
import { VersionsScene } from './VersionsScene.tsx';
import { WallScene } from './WallScene.tsx';

/** Limitation 1 (red row, context, Haiku vs Gemini) still lies on the wall. */
const isWallLimit = (ref: string) => ref === 'row' || ref === 'context' || ref === 'blind-spot';

/** Beats whose layout carries a heading in the fixed heading slot. */
function hasHeading({ beat }: SceneProps): boolean {
  switch (beat.station) {
    case 'compare':
    case 'versions':
    case 'wall':
      return true;
    case 'limitations':
      return isWallLimit(beat.ref);
    default:
      return false;
  }
}

/**
 * The layout of one beat. Only the current beat is in the DOM; the morph to the next
 * beat's layout is done by the browser (see morph.ts).
 */
export function Scene(props: SceneProps) {
  const { beat, index } = props;
  const body = (() => {
    switch (beat.station) {
      case 'title':
        return <TitleScene />;
      case 'demo':
        return (
          <>
            <DemoScene {...props} />
            {beat.ref === 'mia' && <BaselineOrigin />}
          </>
        );
      case 'compare':
      case 'promises':
        return <SheetsScene {...props} />;
      case 'versions':
        return <VersionsScene {...props} />;
      case 'wall':
        return <WallScene {...props} />;
      case 'limitations':
        return isWallLimit(beat.ref) ? <WallScene {...props} /> : <LimitsScene {...props} />;
      case 'ending':
        return <EndingScene {...props} />;
    }
  })();
  return (
    <section aria-label={beat.title} data-scene={beat.id}>
      {hasHeading(props) && <HeadingFor index={index} />}
      {body}
    </section>
  );
}

function HeadingFor({ index }: { index: number }) {
  return <Heading text={headingOf(index)} />;
}
