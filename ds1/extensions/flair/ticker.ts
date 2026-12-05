import { prefersReducedMotion } from '../../1-root/covQLp-carousel/carousel';

export class Ticker {
  private frame = 0;
  private last = 0;
  private budget = 0;

  constructor(
    private readonly step: number,
    private readonly advance: () => boolean,
    private readonly paint: () => void,
    private readonly rest: () => void = () => {},
  ) {}

  wake() {
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  sleep() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.budget = 0;
    this.rest();
  }

  private tick = (now: number) => {
    this.frame = 0;
    this.budget = Math.min(this.budget + (now - this.last) / 1000, 0.05);
    this.last = now;
    let moving = true;
    while (this.budget >= this.step) {
      moving = this.advance();
      this.budget -= this.step;
    }
    this.paint();
    if (moving) this.frame = requestAnimationFrame(this.tick);
    else this.sleep();
  };
}

export function watch(host: Element, seen: (visible: boolean) => void): () => void {
  if (typeof IntersectionObserver !== 'function') {
    seen(true);
    return () => {};
  }
  const view = new IntersectionObserver(entries => seen(entries.some(entry => entry.isIntersecting)), { threshold: 0.25 });
  view.observe(host);
  return () => view.disconnect();
}

export const still = prefersReducedMotion;
