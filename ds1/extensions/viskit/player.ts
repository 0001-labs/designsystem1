import { carouselWord } from '../../1-root/carousel';

export type SceneState = 'playing' | 'paused' | 'finished' | 'still';

export interface SceneOptions {
  control: HTMLElement;
  draw: (elapsed: number) => void;
  finished?: () => void;
  replay?: () => void;
  signal?: AbortSignal;
}

const IN_VIEW = 0.3;
const LONGEST_STEP = 64;
const ICONS: Record<SceneState, string> = { playing: 'pause', paused: 'play-alt', finished: 'refresh', still: 'pause' };

export function playScene(stage: HTMLElement, { control, draw, finished, replay, signal }: SceneOptions) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let duration = 0;
  let elapsed = 0;
  let previous = 0;
  let frame = 0;
  let visible = false;
  let paused = false;
  let resting = false;

  const state = (): SceneState => resting || reduced.matches ? 'still' : elapsed >= duration ? 'finished' : paused ? 'paused' : 'playing';

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (!duration) return;
    const now = state();
    stage.dataset.dsScene = now;
    control.hidden = now === 'still';
    control.setAttribute('aria-label', carouselWord(now === 'playing' ? 'Pause' : 'Play'));
    control.querySelector('ds-icon')?.setAttribute('type', ICONS[now]);
    if (now === 'playing' && visible && !document.hidden && !signal?.aborted) frame = requestAnimationFrame(tick);
  }

  function tick(time: number) {
    elapsed = Math.min(duration, elapsed + (previous ? Math.min(LONGEST_STEP, time - previous) : 0));
    previous = time;
    draw(elapsed);
    if (elapsed < duration) frame = requestAnimationFrame(tick);
    else {
      sync();
      finished?.();
    }
  }

  function load(milliseconds: number, at = 0, hold = false) {
    duration = milliseconds;
    paused = hold;
    resting = false;
    elapsed = !hold && reduced.matches ? duration : Math.min(at, duration);
    draw(elapsed);
    sync();
  }

  function rest() {
    resting = true;
    elapsed = duration;
    draw(elapsed);
    sync();
  }

  const press = () => {
    if (elapsed >= duration) return replay ? replay() : load(duration);
    paused = !paused;
    sync();
  };
  const still = () => {
    if (duration && reduced.matches) {
      elapsed = duration;
      draw(elapsed);
    }
    sync();
  };
  const view = new IntersectionObserver(([entry]) => {
    visible = entry!.intersectionRatio >= IN_VIEW;
    sync();
  }, { threshold: IN_VIEW });

  control.setAttribute('data-ds-playback', '');
  control.addEventListener('click', press);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', still);
  view.observe(stage);

  const stop = () => {
    cancelAnimationFrame(frame);
    view.disconnect();
    control.removeEventListener('click', press);
    document.removeEventListener('visibilitychange', sync);
    reduced.removeEventListener('change', still);
    delete stage.dataset.dsScene;
  };
  signal?.addEventListener('abort', stop, { once: true });

  return { load, rest, stop };
}
