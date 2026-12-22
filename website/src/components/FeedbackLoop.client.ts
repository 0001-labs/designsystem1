import { analyticsTraffic } from '../../../../../Consistency/analytics/google-traffic';
import { version } from '../../../package.json';

const hosts = new Set(['designsystem1.com', 'www.designsystem1.com', 'play.designsystem1.com']);

async function start() {
  const { startIssues } = await import('../../../../../System/parts/issues/client');
  startIssues({ product: 'ds1', version });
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
