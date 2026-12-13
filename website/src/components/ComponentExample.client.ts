import { fitFrame, followPageTheme } from '../lib/example-controls';

const nearby = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    const frame = target as HTMLIFrameElement;
    nearby.unobserve(frame);
    followPageTheme(frame);
    fitFrame(frame);
    frame.src = frame.dataset.src!;
  }
}, { rootMargin: '160px' });

for (const frame of document.querySelectorAll('section[data-example] iframe[data-src]')) nearby.observe(frame);
