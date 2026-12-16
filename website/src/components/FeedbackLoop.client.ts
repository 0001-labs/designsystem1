import { analyticsTraffic } from '../../../../../System/parts/users/google-traffic';
import { version } from '../../../package.json';

const hosts = new Set(['designsystem1.com', 'www.designsystem1.com', 'play.designsystem1.com']);
const privateSelector = '#play-file-list, #play-editor, .play-preview, [data-private]';

async function start() {
  const { startUsers } = await import('../../../../../System/parts/users/client');
  startUsers({ product: 'ds1', version, privateSelector, replay: true });
  if (!location.pathname.startsWith('/play') && location.hostname !== 'play.designsystem1.com') {
    const analytics = document.createElement('script');
    Object.assign(analytics, { analyticsTraffic });
    analytics.src = '/google-analytics.js';
    document.head.append(analytics);
  }
}

if (hosts.has(location.hostname) && window.top === window) {
  if (document.readyState === 'complete') void start();
  else window.addEventListener('load', start, { once: true });
}
