import { ArrowUp } from 'lucide-react';
import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { captionOf, reachedAt } from '../beats.ts';
import { finishStream, useStreamDone } from '../chatStream.ts';
import { MORPH_MS } from '../morph.ts';
import { chatReplay, labels } from '../talk-content.ts';
import { CHAT_RUN } from '../talk-data.ts';
import { CHAT_SCROLL_MS, MARK_MS, MARK_STAGGER_MS } from './chat.ts';
import { parseAnswer, type Item, type Line } from './chatAnswer.ts';
import {
  CHAT_COLUMN_W,
  CHAT_INPUT_BOTTOM,
  CHAT_VIEWPORT,
  CHAT_WINDOW,
  promiseCard,
} from './layout.ts';
import { useMotionMode } from './motion.ts';
import { Obj } from './Obj.tsx';
import { PROMISES } from './promises.ts';
import type { SceneProps } from './types.ts';
import styles from './scene.module.css';

const ANSWER = parseAnswer(CHAT_RUN.answer);

const promiseName = (i: number) => `promise-${i + 1}`;

/** Where the message list stands: empty, streaming, at the end, or on the three topics. */
type Mode = 'empty' | 'stream' | 'end' | 'topics';

/** Space above section 4 when the window scrolls to it. */
const TOPICS_MARGIN = 24;
/** The newest line stays this far above the input field while the answer streams. */
const STREAM_MARGIN = 40;

/** One wheel "line" (deltaMode 1) in stage px. */
const WHEEL_LINE = 40;

/** Offset of `el` from the top of `root` (layout px, unaffected by the stage scale). */
function topIn(el: HTMLElement, root: HTMLElement): number {
  let y = 0;
  let e: HTMLElement | null = el;
  while (e && e !== root) {
    y += e.offsetTop;
    e = e.offsetParent as HTMLElement | null;
  }
  return y;
}

/** One line of the answer; every word is its own span, so it can appear on its own. */
function renderLine(line: Line): ReactNode {
  return line.map((run, r) => {
    const words = run.tokens.map((t, k) =>
      t.word === null ? (
        <Fragment key={k}>{t.text}</Fragment>
      ) : (
        <span key={k} data-w="">
          {t.text}
        </span>
      ),
    );
    if (run.bold) return <strong key={r}>{words}</strong>;
    if (run.em) return <em key={r}>{words}</em>;
    return <Fragment key={r}>{words}</Fragment>;
  });
}

const renderLines = (lines: Line[]) =>
  lines.map((l, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {renderLine(l)}
    </Fragment>
  ));

/** One promise card, numbered, with its icon (one per beat: "One… Two… Three…"). */
function PromiseCard({ i }: { i: number }) {
  const { Icon, ref } = PROMISES[i]!;
  return (
    <Obj name={promiseName(i)} rect={promiseCard(i)} as="li" className={styles.promiseCard}>
      <span className={styles.promiseNumber} aria-hidden="true">
        {i + 1}
      </span>
      <Icon className={styles.promiseIcon} size={96} strokeWidth={1.6} aria-hidden="true" />
      <p className={styles.promiseText}>{captionOf('promises', ref)}</p>
    </Obj>
  );
}

/** The B-S2 answer as a chat app renders it. The three invented topics can be marked. */
function Answer({
  streaming,
  marked,
  lifted,
}: {
  streaming: boolean;
  marked: boolean;
  lifted: boolean[];
}) {
  const item = (it: Item, k: number) => {
    if (it.topic < 0)
      return (
        <li key={k} data-first={it.first}>
          {renderLine(it.line)}
        </li>
      );
    // A lifted line is a promise card now; it keeps its place in the answer.
    if (lifted[it.topic])
      return (
        <li key={k} className={styles.chatTopic} style={{ visibility: 'hidden' }}>
          {renderLine(it.line)}
        </li>
      );
    return (
      <Obj
        key={k}
        name={marked ? promiseName(it.topic) : undefined}
        as="li"
        className={styles.chatTopic}
        style={{ '--i': it.topic } as CSSProperties}
        data-first={it.first}
        data-topic={it.topic}
        data-marked={marked}
      >
        {renderLine(it.line)}
      </Obj>
    );
  };

  return (
    <div className={styles.chatAnswer} data-streaming={streaming} data-chat-answer="">
      {ANSWER.blocks.map((block, b) =>
        block.kind === 'ul' ? (
          <ul
            key={b}
            className={styles.chatList}
            data-topics={block.items.some((it) => it.topic >= 0) || undefined}
          >
            {block.items.map(item)}
          </ul>
        ) : (
          <p
            key={b}
            className={block.kind === 'h1' ? styles.chatH1 : undefined}
            data-first={block.first}
            data-section={block.section}
          >
            {renderLines(block.lines)}
          </p>
        ),
      )}
    </div>
  );
}

/**
 * The chat window (talk spec revision 2, stage 2): the plain prompt with Luca's notes in the
 * input field (C0), sent and answered live (C1, a replay of run B-S2), scrolled to the three
 * topics it invented, which get a red marker (C2) and then lift out as the promise cards.
 */
export function ChatScene({ beat, index }: SceneProps) {
  const motion = useMotionMode();
  const promises = beat.station === 'promises';
  const onStream = beat.station === 'chat' && beat.ref === 'stream';
  const sent = promises || beat.ref !== 'input';
  const marked = promises || beat.ref === 'topics';
  const lifted = PROMISES.map(({ ref }) => promises && reachedAt(index, 'promises', ref));
  const done = useStreamDone(index);
  const streaming = onStream && !done && motion === 'full';
  const mode: Mode = !sent ? 'empty' : marked ? 'topics' : streaming ? 'stream' : 'end';

  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const lastMode = useRef<Mode | null>(null);
  /** Where the message list stands now (stage px from the top). */
  const scrollY = useRef(0);
  const indexRef = useRef(index);
  useLayoutEffect(() => {
    indexRef.current = index;
  });

  // Reduced motion and the export: the whole answer at once.
  useLayoutEffect(() => {
    if (onStream && motion !== 'full') finishStream(index);
  }, [onStream, motion, index]);

  // Scrolling is a transform of the message list; the words appear without new layout.
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    const previous = lastMode.current;
    lastMode.current = mode;
    if (!viewport || !content) return;
    const max = () => Math.max(0, content.offsetHeight - viewport.clientHeight);
    const place = (y: number, ms = 0) => {
      content.style.transition = ms ? `transform ${ms}ms var(--morph-ease)` : 'none';
      content.style.transform = `translate3d(0, ${-Math.round(y)}px, 0)`;
      scrollY.current = y;
    };
    const glide = motion === 'full' && previous !== null && previous !== 'empty';

    if (mode === 'topics') {
      const four = content.querySelector<HTMLElement>('[data-section="4"]');
      const y = four ? topIn(four, content) - TOPICS_MARGIN : 0;
      place(Math.min(max(), Math.max(0, y)), glide ? CHAT_SCROLL_MS : 0);
      return;
    }
    if (mode === 'end') {
      place(max(), glide ? CHAT_SCROLL_MS : 0);
      return;
    }
    place(0);
    if (mode !== 'stream') return;

    // Stream: after the send morph, reveal the words over `chatReplay.streamMs`; the list
    // follows the newest line. Word positions are read once, not per frame.
    const html = document.documentElement;
    let raf = 0;
    let timer = 0;
    // Start once the send morph is over: nothing may change under a running morph.
    const begin = () => {
      if (html.hasAttribute('data-morph')) {
        timer = window.setTimeout(begin, 50);
        return;
      }
      const words = [...content.querySelectorAll<HTMLElement>('[data-w]')];
      const blocks = [...content.querySelectorAll<HTMLElement>('[data-first]')];
      const bottoms = words.map((w) => topIn(w, content) + w.offsetHeight);
      const height = viewport.clientHeight;
      const limit = max();
      let shown = 0;
      let block = 0;
      let y = 0;
      let start = -1;
      let last = 0;
      html.dataset.chatStreaming = '';
      const tick = (t: number) => {
        if (start < 0) start = last = t;
        const due = Math.min(
          words.length,
          Math.ceil(((t - start) / chatReplay.streamMs) * words.length),
        );
        while (shown < due) {
          while (block < blocks.length && Number(blocks[block]!.dataset.first) <= shown) {
            blocks[block++]!.dataset.on = '';
          }
          words[shown++]!.dataset.on = '';
        }
        const target = Math.min(
          limit,
          Math.max(0, (bottoms[shown - 1] ?? 0) - height + STREAM_MARGIN),
        );
        y += (target - y) * (1 - Math.exp(-(t - last) / 140));
        last = t;
        place(y);
        if (shown >= words.length && Math.abs(target - y) < 1) {
          delete html.dataset.chatStreaming;
          finishStream(indexRef.current);
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    timer = window.setTimeout(begin, MORPH_MS);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      delete html.dataset.chatStreaming;
    };
  }, [mode, motion]);

  // The answer is complete: the reader can scroll it like a chat (wheel, trackpad, touch).
  // The arrow keys stay navigation; the next click glides on to the topics from here.
  useEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (mode !== 'end' || !viewport || !content) return;
    const scrollTo = (y: number) => {
      const max = Math.max(0, content.offsetHeight - viewport.clientHeight);
      const next = Math.min(max, Math.max(0, y));
      content.style.transition = 'none';
      content.style.transform = `translate3d(0, ${-Math.round(next)}px, 0)`;
      scrollY.current = next;
    };
    // Screen px → stage px (the stage is scaled to the screen).
    const scale = () => {
      const h = viewport.getBoundingClientRect().height;
      return h > 0 && viewport.clientHeight > 0 ? h / viewport.clientHeight : 1;
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const unit =
        event.deltaMode === 1 ? WHEEL_LINE : event.deltaMode === 2 ? viewport.clientHeight : 1;
      const dy = event.deltaY * unit;
      scrollTo(scrollY.current + (event.deltaMode === 0 ? dy / scale() : dy));
    };
    let drag: { id: number; startY: number; from: number } | null = null;
    const onDown = (event: PointerEvent) => {
      drag = { id: event.pointerId, startY: event.clientY, from: scrollY.current };
      viewport.setPointerCapture?.(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      scrollTo(drag.from - (event.clientY - drag.startY) / scale());
    };
    const onUp = (event: PointerEvent) => {
      if (drag?.id === event.pointerId) drag = null;
    };
    viewport.addEventListener('wheel', onWheel, { passive: false });
    viewport.addEventListener('pointerdown', onDown);
    viewport.addEventListener('pointermove', onMove);
    viewport.addEventListener('pointerup', onUp);
    viewport.addEventListener('pointercancel', onUp);
    return () => {
      viewport.removeEventListener('wheel', onWheel);
      viewport.removeEventListener('pointerdown', onDown);
      viewport.removeEventListener('pointermove', onMove);
      viewport.removeEventListener('pointerup', onUp);
      viewport.removeEventListener('pointercancel', onUp);
    };
  }, [mode]);

  const markTiming = {
    '--mark-delay': `${CHAT_SCROLL_MS}ms`,
    '--mark-stagger': `${MARK_STAGGER_MS}ms`,
    '--mark-ms': `${MARK_MS}ms`,
  } as CSSProperties;

  return (
    <>
      <Obj
        name="chat"
        rect={CHAT_WINDOW}
        className={styles.chatWindow}
        style={markTiming}
        data-faded={promises}
        data-animate={motion === 'full'}
        data-chat={mode}
      >
        <div className={styles.chatHeader}>{labels.chatModel}</div>
        <div
          ref={viewportRef}
          className={styles.chatViewport}
          data-chat-viewport=""
          style={{ top: CHAT_VIEWPORT.y, height: CHAT_VIEWPORT.h }}
        >
          <div ref={contentRef} className={styles.chatContent} style={{ width: CHAT_COLUMN_W }}>
            {sent && (
              <>
                <Obj name={onStream ? 'chat-prompt' : undefined} className={styles.chatBubble}>
                  <p className={styles.chatPromptText}>{CHAT_RUN.prompt}</p>
                </Obj>
                <Answer streaming={streaming} marked={marked} lifted={lifted} />
              </>
            )}
          </div>
        </div>
        {/* Demo → chat: the app shrinks into this box (named only in that morph). */}
        <Obj
          name={sent ? undefined : 'app'}
          group={sent ? undefined : 'app'}
          className={styles.chatInputBox}
          style={{
            left: (CHAT_WINDOW.w - CHAT_COLUMN_W) / 2,
            bottom: CHAT_INPUT_BOTTOM,
            width: CHAT_COLUMN_W,
          }}
        >
          <Obj name="chat-input" className={styles.chatInput} data-sent={sent}>
            {sent ? (
              <Obj name="chat-reply" as="span" className={styles.chatPlaceholder}>
                {labels.chatReply}
              </Obj>
            ) : (
              // Same box as the message bubble: on send it only moves up.
              <Obj name="chat-prompt" className={styles.chatPrompt} data-chat-input="">
                <p className={styles.chatPromptText}>{CHAT_RUN.prompt}</p>
              </Obj>
            )}
            <Obj name="chat-send" as="span" className={styles.chatSend} data-sent={sent}>
              <ArrowUp size={32} strokeWidth={2.6} aria-hidden="true" />
              <span className={styles.srOnly}>{labels.chatSend}</span>
            </Obj>
          </Obj>
        </Obj>
      </Obj>

      {promises && (
        <ol className={styles.promiseList} aria-label="Three promises">
          {PROMISES.map((_, i) => (lifted[i] ? <PromiseCard key={i} i={i} /> : null))}
        </ol>
      )}
    </>
  );
}
