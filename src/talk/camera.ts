/**
 * The virtual camera. The talk is one world; the camera only changes how we look at it.
 * World units are "stage pixels": one station fills a 1920 × 1080 stage at zoom 1.
 */
import { beats, type StationId } from './talk-content.ts';

export const STAGE_W = 1920;
export const STAGE_H = 1080;
/** Perspective distance in stage pixels (scaled with the stage). */
export const PERSPECTIVE = 1800;

export interface Camera {
  x: number;
  y: number;
  z: number;
  zoom: number;
  /** Tilt of the desk towards the viewer, degrees. */
  rx: number;
  /** Roll, degrees. */
  rz: number;
}

/** Centre of each station on the desk. The ending shares the title's spot. */
export const stationCenter: Record<StationId, { x: number; y: number }> = {
  title: { x: 0, y: 0 },
  demo: { x: 2600, y: -300 },
  compare: { x: 5200, y: 400 },
  promises: { x: 5000, y: 2500 },
  versions: { x: 2300, y: 2800 },
  wall: { x: -600, y: 3000 },
  limitations: { x: -2900, y: 1100 },
  ending: { x: 0, y: 0 },
};

/** Versions station: each card sits further along the depth axis. */
export const VERSION_STEP = { x: 300, z: -1300 };
export const versionOrderRefs = ['baseline', 'R1', 'R2', 'R3', 'R3.1'];

const base = (station: StationId, patch: Partial<Camera> = {}): Camera => ({
  ...stationCenter[station],
  z: 0,
  zoom: 1,
  rx: 0,
  rz: 0,
  ...patch,
});

/** Camera position for one beat. */
export function cameraFor(station: StationId, ref: string): Camera {
  const c = stationCenter[station];
  switch (station) {
    case 'title':
      // Far out, looking down at the desk at an angle.
      return base('title', { zoom: 0.62, rx: 24, rz: -3, y: 40 });
    case 'demo':
      // Flat and full-size: the live app must be crisp and clickable.
      return base('demo');
    case 'compare':
      return ref === 'topics'
        ? base('compare', { x: c.x - 430, y: c.y + 20, zoom: 1.3 })
        : base('compare', { zoom: 0.98 });
    case 'promises':
      return base('promises', { rx: 8, y: c.y + 20 });
    case 'versions': {
      const i = Math.max(0, versionOrderRefs.indexOf(ref));
      return base('versions', {
        x: c.x + i * VERSION_STEP.x,
        z: i * VERSION_STEP.z,
        rx: 4,
      });
    }
    case 'wall':
      return ref === 'x2' ? base('wall', { zoom: 0.95 }) : base('wall', { zoom: 0.97, rx: 2 });
    case 'limitations':
      return base('limitations', { rx: 8 });
    case 'ending':
      // First the unfolding sheet alone, then the closing line next to it.
      return ref === 'close'
        ? base('ending', { zoom: 0.96 })
        : base('ending', { x: c.x - 400, zoom: 1.02 });
  }
}

export const beatCameras: Camera[] = beats.map((b) => cameraFor(b.station, b.ref));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Distance between two cameras in screens (used for flight length and zoom-out). */
export function flightDistance(a: Camera, b: Camera): number {
  return Math.hypot(b.x - a.x, b.y - a.y, (b.z - a.z) * 0.4) / STAGE_W;
}

/** Flight length in ms: longer flights take a bit longer, never rushed, never slow. */
export function flightDuration(a: Camera, b: Camera): number {
  return Math.round(900 + Math.min(1100, flightDistance(a, b) * 420));
}

/**
 * Camera at time t (0–1, eased) of a flight from a to b. Zoom interpolates in log space
 * and dips on long flights, so the camera pulls back, glides and comes in again.
 */
export function interpolateCamera(a: Camera, b: Camera, t: number): Camera {
  const lift = Math.min(0.45, flightDistance(a, b) * 0.16);
  const zoom =
    Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), t)) * (1 - lift * Math.sin(Math.PI * t));
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
    zoom,
    rx: lerp(a.rx, b.rx, t),
    rz: lerp(a.rz, b.rz, t),
  };
}

const n = (v: number) => Number(v.toFixed(3));

/** CSS transform of the world element for a camera, with `fit` = stage-to-screen scale. */
export function cameraTransform(c: Camera, fit: number): string {
  const s = n(fit);
  const z = n(c.zoom);
  return [
    `scale3d(${s}, ${s}, ${s})`,
    `rotateX(${n(c.rx)}deg)`,
    `rotateZ(${n(c.rz)}deg)`,
    `scale3d(${z}, ${z}, ${z})`,
    `translate3d(${n(-c.x)}px, ${n(-c.y)}px, ${n(-c.z)}px)`,
  ].join(' ');
}
