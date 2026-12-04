import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../App.tsx';
import { SessionProvider } from '../state/SessionProvider.tsx';
import { BEAT_COUNT } from './beats.ts';
import PresenterPage from './PresenterPage.tsx';
import { beats } from './talk-content.ts';
import TalkPage from './TalkPage.tsx';

function renderAt(route: string, element: ReactNode) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route path="/talk" element={element} />
        <Route path="/talk/presenter" element={element} />
      </Routes>
    </MemoryRouter>,
  );
}

const beatOf = (container: HTMLElement) =>
  Number(container.querySelector('[data-beat]')?.getAttribute('data-beat'));

const press = (key: string) => fireEvent.keyDown(window, { key });

describe('talk mode', () => {
  afterEach(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
  });

  it('steps through every beat with the keyboard and the clicker keys', () => {
    const { container, unmount } = renderAt('/talk?motion=none', <TalkPage />);
    expect(beatOf(container)).toBe(0);
    press('ArrowRight');
    expect(beatOf(container)).toBe(1);
    press('PageDown');
    press(' ');
    expect(beatOf(container)).toBe(3);
    press('PageUp');
    press('ArrowLeft');
    expect(beatOf(container)).toBe(1);
    for (let i = 0; i < BEAT_COUNT + 3; i++) press('PageDown');
    expect(beatOf(container)).toBe(BEAT_COUNT - 1);
    press('Home');
    expect(beatOf(container)).toBe(0);
    press('ArrowLeft');
    expect(beatOf(container)).toBe(0);
    unmount();
    // Renders the whole canvas once per key press: slow in jsdom, fast in a browser.
  }, 30000);

  it('opens at the beat in the URL and announces it', () => {
    const { container, unmount } = renderAt('/talk?beat=4&motion=none', <TalkPage />);
    expect(beatOf(container)).toBe(4);
    expect(screen.getByText(`5 of ${BEAT_COUNT}: ${beats[4]!.title}`)).toBeInTheDocument();
    unmount();
  });

  it('embeds the live app for Luca and Mia', () => {
    const { container, unmount } = renderAt('/talk?beat=1&motion=none', <TalkPage />);
    const frames = [...container.querySelectorAll('iframe')];
    expect(frames.map((f) => f.getAttribute('src'))).toEqual([
      `${import.meta.env.BASE_URL}#/meeting/1/setup?persona=luca`,
      `${import.meta.env.BASE_URL}#/meeting/2/setup?persona=mia`,
    ]);
    // Only the current demo is interactive; the other is inert.
    expect(frames[0]!.parentElement).not.toHaveAttribute('inert');
    expect(frames[1]!.parentElement).toHaveAttribute('inert');
    unmount();
  });

  it('completes the chat stream on a quick second click and never skips the topics', () => {
    const start = beats.findIndex((b) => b.id === 'chat-input');
    const { container, unmount } = renderAt(`/talk?beat=${start}&motion=full`, <TalkPage />);
    press('PageDown');
    expect(container.querySelector('[data-beat-id]')).toHaveAttribute(
      'data-beat-id',
      'chat-stream',
    );
    expect(container.querySelector('[data-chat-answer]')).toHaveAttribute('data-streaming', 'true');
    press('PageDown');
    expect(container.querySelector('[data-beat-id]')).toHaveAttribute(
      'data-beat-id',
      'chat-stream',
    );
    expect(container.querySelector('[data-chat-answer]')).toHaveAttribute(
      'data-streaming',
      'false',
    );
    press('PageDown');
    expect(container.querySelector('[data-beat-id]')).toHaveAttribute(
      'data-beat-id',
      'chat-topics',
    );
    unmount();
  });

  it('respects reduced motion with a cross-fade instead of a flight', () => {
    const { container, unmount } = renderAt('/talk?motion=reduce', <TalkPage />);
    expect(container.querySelector('[data-motion]')).toHaveAttribute('data-motion', 'reduce');
    unmount();
  });
});

describe('presenter view', () => {
  it('shows the beat, the speaker, the notes and a 7:00 countdown', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt('/talk/presenter', <PresenterPage />);
    expect(screen.getByRole('heading', { name: beats[0]!.title })).toBeInTheDocument();
    expect(screen.getByText(beats[0]!.speaker)).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent('7:00');
    expect(screen.getByText('On time')).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Next/ }));
    expect(screen.getByRole('heading', { name: beats[1]!.title })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pause/ })).toBeInTheDocument();
    unmount();
  });

  it('keeps the talk window and the presenter window in sync', async () => {
    if (typeof BroadcastChannel === 'undefined') return;
    const talk = renderAt('/talk?motion=none', <TalkPage />);
    const presenter = renderAt('/talk/presenter', <PresenterPage />);
    await act(async () => {
      fireEvent.click(presenter.getAllByRole('button', { name: /Next/ })[0]!);
    });
    await waitFor(() => expect(beatOf(talk.container)).toBe(1));
    act(() => press('PageDown'));
    await waitFor(() =>
      expect(presenter.getByRole('heading', { name: beats[2]!.title })).toBeInTheDocument(),
    );
    talk.unmount();
    presenter.unmount();
  });
});

describe('normal app', () => {
  it('still runs next to the talk routes', () => {
    render(
      <SessionProvider>
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      </SessionProvider>,
    );
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /home/i })).toBeInTheDocument();
  });
});
