import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type TransitionEventHandler,
} from 'react';
import { useMotionMode } from './motion.ts';
import { HEADING, type Rect } from '../stage.ts';
import styles from './scene.module.css';

function rectStyle(r: Rect): CSSProperties {
  return { left: r.x, top: r.y, width: r.w, ...(r.h === undefined ? {} : { height: r.h }) };
}

/**
 * One object on the stage: an absolutely placed box with a morph name. The same name in
 * the next beat's layout makes the browser morph this box into that one.
 *
 * A `ghost` is an invisible stand-in that marks where an object comes from or goes to,
 * so new objects grow out of existing ones instead of appearing from nowhere.
 */
export function Obj({
  name,
  group,
  rect,
  ghost = false,
  as: Tag = 'div',
  className,
  style,
  children,
  ...rest
}: {
  name?: string;
  /**
   * Objects of a group carry their name only in the transitions that ask for the group
   * (morphs.ts `transitionGroups`), via talk-morph.css.
   */
  group?: string;
  rect?: Rect;
  ghost?: boolean;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  [attr: `aria-${string}` | `data-${string}`]: unknown;
  role?: string;
  onTransitionEnd?: TransitionEventHandler;
}) {
  const motion = useMotionMode();
  const named = name && (motion === 'full' || motion === 'none');
  const merged: CSSProperties = {
    ...(rect ? rectStyle(rect) : {}),
    ...(named && !group ? { viewTransitionName: name } : {}),
    ...(named && group ? ({ '--morph-name': name } as CSSProperties) : {}),
    ...style,
  };
  return (
    <Tag
      className={[rect ? styles.obj : undefined, ghost ? styles.ghost : undefined, className]
        .filter(Boolean)
        .join(' ')}
      style={merged}
      data-morph={name}
      data-morph-group={group}
      data-ghost={ghost || undefined}
      aria-hidden={ghost || undefined}
      {...rest}
    >
      {ghost ? null : children}
    </Tag>
  );
}

/** Ghosts: invisible stand-ins for objects that grow out of (or shrink into) `rect`. */
export function Ghosts({ names, rect, group }: { names: string[]; rect: Rect; group?: string }) {
  return (
    <>
      {names.map((n) => (
        <Obj key={n} name={n} group={group} rect={rect} ghost />
      ))}
    </>
  );
}

/** The heading of a beat: always the same place, the same size. */
export function Heading({ text }: { text: string | undefined }) {
  if (!text) return null;
  return (
    <Obj name="heading" rect={HEADING} as="h2" className={styles.heading}>
      {text}
    </Obj>
  );
}

/**
 * Makes its content inert: not focusable, not clickable, hidden from assistive tech.
 * React 18 does not know the `inert` attribute yet, so it is set on the DOM node.
 */
export function Inert({
  active = true,
  className,
  style,
  children,
}: {
  active?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (active) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }, [active]);
  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}

/**
 * Shrinks its content (font scale, not a transform) until it fits the box, so a verbatim
 * snippet is never cut off. `--fit` goes from 1 down to `min`.
 */
export function AutoFit({
  height,
  min = 0.6,
  className,
  children,
}: {
  height: number;
  min?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let lo = min;
      let hi = 1;
      el.style.setProperty('--fit', '1');
      if (el.scrollHeight <= height || el.scrollHeight === 0) {
        setScale(1);
        return;
      }
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2;
        el.style.setProperty('--fit', String(mid));
        if (el.scrollHeight <= height) lo = mid;
        else hi = mid;
      }
      el.style.setProperty('--fit', String(lo));
      setScale(lo);
    };
    fit();
    let alive = true;
    void document.fonts?.ready.then(() => alive && fit());
    return () => {
      alive = false;
    };
  }, [height, min, children]);
  return (
    <div
      ref={ref}
      className={[styles.autoFit, className].filter(Boolean).join(' ')}
      style={{ '--fit': scale } as CSSProperties}
    >
      {children}
    </div>
  );
}
