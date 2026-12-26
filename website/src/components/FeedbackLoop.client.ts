import { analyticsTraffic } from '../../../../../System/parts/public-pages/google-traffic';
import { version } from '../../../package.json';
import { OWNER_EVENT, isOwner } from '../lib/owner';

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

let stopReport: (() => void) | undefined;
function followOwner() {
  if (!isOwner()) { stopReport?.(); stopReport = undefined; return; }
  void import('../lib/report').then(({ startOwnerReport }) => { if (isOwner()) stopReport ??= startOwnerReport(version); }, () => undefined);
}

if (hosts.has(location.hostname) && window.top === window) {
  window.addEventListener(OWNER_EVENT, followOwner);
  followOwner();
  if (document.readyState === 'complete') void start();
  else window.addEventListener('load', start, { once: true });
}
