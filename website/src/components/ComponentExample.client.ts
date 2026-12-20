import { fitFrame, followPageTheme, whenNearby } from '../lib/example-controls';

whenNearby<HTMLIFrameElement>('section[data-example] iframe[data-src]', frame => {
  followPageTheme(frame);
  fitFrame(frame);
  frame.src = frame.dataset.src!;
});
