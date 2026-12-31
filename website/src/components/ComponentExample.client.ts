import { fitFrame, followPageTheme, whenNearby } from '../lib/example-controls';

const oneScreenAhead = '100%';

whenNearby<HTMLIFrameElement>('section[data-example] iframe[data-src]', frame => {
  followPageTheme(frame);
  fitFrame(frame);
  frame.src = frame.dataset.src!;
}, oneScreenAhead);
