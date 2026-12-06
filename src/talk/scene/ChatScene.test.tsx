import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getScenario } from '../../data/index.ts';
import { indexOf } from '../beats.ts';
import { enterBeat, finishStream, holdNext, STREAM_BEAT } from '../chatStream.ts';
import { normalise } from '../prompt.ts';
import { beats, chatReplay } from '../talk-content.ts';
import { B_S2_INVENTED_TOPICS, CHAT_RUN, prompts, THREAD_SCENARIO_ID } from '../talk-data.ts';
import { parseAnswer, plainText } from './chatAnswer.ts';
import { MotionContext } from './motion.ts';
import { Scene } from './Scene.tsx';

import runFile from '../../../data-source/baseline/B-S2.md?raw';

function renderAt(station: 'chat' | 'promises', ref: string) {
  const index = indexOf(station, ref);
  return render(
    <MotionContext.Provider value="full">
      <Scene beat={beats[index]!} index={index} from={beats[index - 1]} noteField={null} />
    </MotionContext.Provider>,
  );
}

describe('chat window content is verbatim (talk spec revision 2, stage 2, section 4)', () => {
  const raw = runFile.replace(/\r/g, '');

  it('puts the baseline prompt with the notes of run B-S2 into the input field', () => {
    expect(prompts.baseline).toContain('[notes]');
    expect(CHAT_RUN.prompt).toBe(prompts.baseline.replace('[notes]', CHAT_RUN.notes));
    expect(raw).toContain(`## Input: notes\n\`\`\`text\n${CHAT_RUN.notes}\n\`\`\``);
    // The same notes as Luca's notes field in the app.
    expect(CHAT_RUN.notes).toBe(getScenario(THREAD_SCENARIO_ID)?.notes);
    const { container, unmount } = renderAt('chat', 'input');
    expect(container.querySelector('[data-chat-input]')?.textContent).toBe(CHAT_RUN.prompt);
    unmount();
  });

  it('answers with the B-S2 output, unchanged', () => {
    expect(raw.trimEnd().endsWith(CHAT_RUN.answer)).toBe(true);
    expect(CHAT_RUN.answer).toBe(getScenario(THREAD_SCENARIO_ID)?.baselineText?.trim());
    const { container, unmount } = renderAt('chat', 'stream');
    // Read it as a reader sees it: blocks and line breaks separate words.
    const answer = container.querySelector('[data-chat-answer]')!.cloneNode(true) as HTMLElement;
    answer.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
    const shown = [...answer.querySelectorAll('p, li')].map((el) => el.textContent).join(' ');
    expect(normalise(shown)).toBe(normalise(plainText(CHAT_RUN.answer)));
    unmount();
  });

  it('renders headings, bold, italics and bullets like a chat app', () => {
    const { container, unmount } = renderAt('chat', 'topics');
    const answer = container.querySelector('[data-chat-answer]')!;
    expect(answer.querySelectorAll('strong').length).toBeGreaterThanOrEqual(7);
    expect(answer.querySelectorAll('em').length).toBeGreaterThanOrEqual(5);
    expect(answer.querySelectorAll('li')).toHaveLength(10);
    expect(answer.querySelector('[data-section="4"]')).toHaveTextContent(
      '4. Talk through topic options (10 min)',
    );
    unmount();
  });

  it('marks exactly the three invented topic questions on C2, not before', () => {
    const topics = (ref: string) => {
      const { container, unmount } = renderAt('chat', ref);
      const lines = [...container.querySelectorAll<HTMLElement>('[data-topic]')].map((el) => ({
        text: el.textContent,
        marked: el.dataset.marked,
        name: el.dataset.morph,
      }));
      unmount();
      return lines;
    };
    expect(topics('stream').map((t) => t.marked)).toEqual(['false', 'false', 'false']);
    const marked = topics('topics');
    expect(marked.map((t) => t.text)).toEqual(B_S2_INVENTED_TOPICS);
    expect(marked.map((t) => t.marked)).toEqual(['true', 'true', 'true']);
    expect(marked.map((t) => t.name)).toEqual(['promise-1', 'promise-2', 'promise-3']);
    expect(parseAnswer(CHAT_RUN.answer).words).toBeGreaterThan(300);
  });

  it('has no provider logo: the header is the model name from the content file', () => {
    const { container, unmount } = renderAt('chat', 'input');
    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('Claude Haiku');
    unmount();
  });
});

describe('the stream on stage (section 5: robust on stage)', () => {
  it('holds the next click while the answer streams, once', () => {
    expect(STREAM_BEAT).toBe(indexOf('chat', 'stream'));
    enterBeat(STREAM_BEAT, STREAM_BEAT - 1);
    // Second click: completes the stream, the talk stays.
    expect(holdNext(STREAM_BEAT)).toBe(true);
    // Third click: moves on to C2.
    expect(holdNext(STREAM_BEAT)).toBe(false);
    expect(holdNext(STREAM_BEAT - 1)).toBe(false);
  });

  it('does not stream when the talk steps back onto the beat or opens it directly', () => {
    enterBeat(STREAM_BEAT + 1, STREAM_BEAT);
    enterBeat(STREAM_BEAT, STREAM_BEAT + 1);
    expect(holdNext(STREAM_BEAT)).toBe(false);
    enterBeat(0, undefined);
    enterBeat(STREAM_BEAT, undefined);
    expect(holdNext(STREAM_BEAT)).toBe(false);
  });

  it('never holds longer than the stream takes', () => {
    enterBeat(0, undefined);
    const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
    enterBeat(STREAM_BEAT, STREAM_BEAT - 1);
    now.mockReturnValue(1000 + chatReplay.streamMs + 5000);
    expect(holdNext(STREAM_BEAT)).toBe(false);
    now.mockRestore();
    finishStream(STREAM_BEAT);
  });
});

describe('the chat window scrolls like a chat once the answer is complete', () => {
  const transformOf = (container: HTMLElement) =>
    container.querySelector<HTMLElement>('[data-chat-viewport] > div')!.style.transform;

  it('follows the wheel within the answer, and only on the finished answer', () => {
    // Message list 2000 px tall in a 600 px window: it can scroll 1400 px.
    const offset = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(2000);
    const client = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(600);
    try {
      enterBeat(STREAM_BEAT, undefined);
      const end = renderAt('chat', 'stream');
      const viewport = end.container.querySelector('[data-chat-viewport]')!;
      expect(transformOf(end.container)).toBe('translate3d(0, -1400px, 0)');
      fireEvent.wheel(viewport, { deltaY: -300 });
      expect(transformOf(end.container)).toBe('translate3d(0, -1100px, 0)');
      fireEvent.wheel(viewport, { deltaY: 5000 });
      expect(transformOf(end.container)).toBe('translate3d(0, -1400px, 0)');
      fireEvent.wheel(viewport, { deltaY: -5000 });
      expect(transformOf(end.container)).toBe('translate3d(0, 0px, 0)');
      end.unmount();

      const topics = renderAt('chat', 'topics');
      const before = transformOf(topics.container);
      fireEvent.wheel(topics.container.querySelector('[data-chat-viewport]')!, { deltaY: -300 });
      expect(transformOf(topics.container)).toBe(before);
      topics.unmount();
    } finally {
      offset.mockRestore();
      client.mockRestore();
    }
  });
});
