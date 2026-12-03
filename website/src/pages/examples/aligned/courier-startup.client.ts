  import { onSquares, reducedMotion } from '../../../lib/aligned-study';

  const root = document.documentElement;
  onSquares(({ across, narrow }) => {
    const stack = narrow || across < 64;
    root.classList.toggle('hm-stack', stack);
    const a = Math.floor((across - 60) / 2) + 1;
    root.style.setProperty('--hm-a', String(a));
    root.style.setProperty('--hm-b', String(a + 32));
    root.style.setProperty('--hm-p2', String(a + 21));
    root.style.setProperty('--hm-p3', String(a + 42));
    root.style.setProperty('--hm-f', String(a + 20));
    root.style.setProperty('--hm-s2', String(a + 15));
    root.style.setProperty('--hm-s3', String(a + 30));
    root.style.setProperty('--hm-s4', String(a + 45));
  });

  const route = document.getElementById('route') as unknown as SVGPathElement;
  const gerald = document.getElementById('gerald') as unknown as SVGGElement;
  const length = route.getTotalLength();
  const AT = 0.64;
  const place = (f: number, bob = 0) => {
    const p = route.getPointAtLength(length * f);
    const q = route.getPointAtLength(Math.min(length, length * f + 0.2));
    const flip = q.x < p.x ? -1 : 1;
    gerald.setAttribute('transform', `translate(${p.x} ${p.y + bob}) scale(${flip} 1)`);
  };
  if (reducedMotion()) place(AT);
  else {
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 3200);
      const eased = 1 - Math.pow(1 - t, 3);
      place(AT * eased, t === 1 ? Math.sin(now / 420) * 0.08 : 0);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
