export const OWNER_EVENT = 'ds1-owner';

let owner = false;
let settled = false;
let generation = 0;

const ownerMarked = () => /(?:^|;\s*)ds1-owner=1(?:;|$)/.test(document.cookie);
export const isOwner = () => owner;
export const expectsOwner = () => settled ? owner : ownerMarked();

function publish(next: boolean) {
  if (settled && next === owner) return;
  owner = next;
  settled = true;
  document.documentElement.toggleAttribute('data-ds-owner', owner);
  window.dispatchEvent(new CustomEvent(OWNER_EVENT, { detail: { owner } }));
}

async function checkOwner(): Promise<void> {
  const current = ++generation;
  let next = false;
  if (ownerMarked()) {
    try { next = (await fetch('/api/owner', { credentials: 'same-origin', cache: 'no-store' })).status === 204; } catch { next = false; }
  }
  if (current === generation) publish(next);
}

export function connectOwner() {
  window.addEventListener('ds1:access-invalidated', () => void checkOwner());
  window.addEventListener('focus', () => { if (ownerMarked() !== owner) void checkOwner(); });
  window.addEventListener('pageshow', event => { if (event.persisted) void checkOwner(); });
  void checkOwner();
}
