  import { fitFrame, followPageTheme } from '../lib/example-controls';
  const nearby = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      const frame = target as HTMLIFrameElement;
      nearby.unobserve(frame);
      if (frame.dataset.src) frame.src = frame.dataset.src;
    }
  }, { rootMargin: '160px' });
  document.querySelectorAll<HTMLElement>('section[data-example]').forEach(example => {
    const frame = example.querySelector<HTMLIFrameElement>('iframe')!;
    followPageTheme(frame);
    fitFrame(frame);
    nearby.observe(frame);
  });
