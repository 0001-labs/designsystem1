/**
 * Sudden leaves: when the trace just before a person left a project shows
 * something went wrong or stalled, the leave opens an "investigate" issue in
 * System → Issues (issues.ts), so the owner or the issue fixer reads the trace
 * and finds out why. Not every leave: only one whose last moments give a reason.
 *
 * Pure model shared by the browser facade (sudden-leave.ts) and the Worker.
 * Nothing here reads or keeps text a person wrote or read.
 */
import type { FeedbackEvent } from './events';

/** What the client names any control inside its `privateSelector` (client.ts, `describeControl`). */
const PRIVATE_CONTROL = 'private';
/** How far back from a leave its reason is looked for. */
export const SUDDEN_LEAVE_WINDOW = 15_000;
/** A signed-in person gone this soon after arriving bounced. */
export const BOUNCE_MS = 5_000;
/** A page that opens this soon after a leave means the person submitted and navigated, not abandoned a field. */
export const SUBMITTED_NAVIGATION_MS = 5_000;
const LINK_PRESS_MS = 2_000;

/** Browser notifications that do not signal a failed project operation. Exact matches only. */
export const BROWSER_NOTIFICATIONS = [
  'ResizeObserver loop completed with undelivered notifications.',
  'ResizeObserver loop limit exceeded',
  'Skipping view transition because skipTransition() was called.',
  'Skipping view transition because viewport size changed.',
  'Transition was aborted because of invalid state. Page already revealed',
  'Transition was skipped',
] as const;

/**
 * The message with what changes between occurrences of one bug taken out:
 * addresses, ids (a UUID, a run of hex, a token of letters and digits six or
 * more long) and numbers. The words stay, quoted names too.
 */
export function normalizeMessage(message: string): string {
  return message
    .trim()
    .replace(/\b[a-z][a-z0-9+.-]*:\/\/[^\s'"`)\]]+/gi, '<url>')
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '<id>')
    .replace(/\b0x[0-9a-f]+\b/gi, '<n>')
    // A number with its unit (1500ms, 12px) is a number, not an id.
    .replace(/\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{6,}\b/g, token => (/^\d+[a-z]{1,3}$/i.test(token) ? token : '<id>'))
    .replace(/\d+(?:\.\d+)?/g, '<n>')
    .replace(/\s+/g, ' ');
}

/** A leave's path with ids and numbers out, as a message is normalized: `/projects/abc123` and `/projects/def456` are one place. */
export const leavePath = (path: string): string => normalizeMessage(path || '/') || '/';

/** Why a leave was sudden, first match wins in this order. */
export const SUDDEN_LEAVE_REASONS = ['rage-click', 'after-error', 'stuck', 'unsaved', 'while-loading', 'bounce'] as const;
export type SuddenLeaveReason = (typeof SUDDEN_LEAVE_REASONS)[number];

/** Each reason in the words System's pages, the CLI and the brief use. */
export const SUDDEN_LEAVE_WORDS: Record<SuddenLeaveReason, string> = {
  'rage-click': 'rage clicks just before leaving',
  'after-error': 'an error just before leaving',
  stuck: 'the same control pressed three or more times with nothing happening',
  unsaved: 'a field changed and never saved',
  'while-loading': 'the page was still loading',
  bounce: `a signed-in person pressed something and left within ${BOUNCE_MS / 1000} s of arriving`,
};

const latest = <T>(items: readonly T[], test: (item: T) => boolean): T | undefined => {
  for (let i = items.length - 1; i >= 0; i--) if (test(items[i])) return items[i];
  return undefined;
};
/** Design system 1's contrast watch reports what it measured as a failure (`contrast.<theme>.<component>`): a finding about the page, not something the person met, so a leave after one is no sudden leave. */
const isDesignFinding = (event: FeedbackEvent) => typeof event.props?.failureCode === 'string' && event.props.failureCode.startsWith('contrast.');
const APPLIED_AS_CHOSEN = ['input:checkbox', 'input:radio', 'checkbox', 'radio', 'switch', 'menuitemcheckbox', 'menuitemradio', 'input:range', 'slider'];
const CREDENTIAL_FIELDS = ['input:password', 'input:email', 'input:text'];
const appliesOnPress = (event: FeedbackEvent) => Boolean(event.props?.toggle) || event.props?.role === 'summary' || APPLIED_AS_CHOSEN.includes(String(event.props?.role));
/** A page or a step the project named: the person got somewhere. The recorder's own "Recording started" step is not one. */
const moved = (event: FeedbackEvent) => event.kind === 'page' || (event.kind === 'step' && event.props?.source !== 'rage-click');
/** Press names that dismiss without submitting work, still unsaved when they follow a change. */
const DISMISS_PRESS = /^(?:close|cancel|dismiss|back|×|✕)$/i;
/** A press after a change that submits a form or follows a link, not a dismiss control. */
const submittedPress = (event: FeedbackEvent) => {
  if (event.kind !== 'press') return false;
  const role = String(event.props?.role ?? '');
  if (role === 'link' || role === 'input:submit') return true;
  return role === 'button' && !DISMISS_PRESS.test(event.name.trim());
};
const openedSoon = (event: FeedbackEvent, leaveAt: number) =>
  event.kind === 'page' && event.at > leaveAt && event.at - leaveAt <= SUBMITTED_NAVIGATION_MS;
const followedLink = (recent: readonly FeedbackEvent[], leaveAt: number, after: readonly FeedbackEvent[] = []) => {
  const press = latest(recent, event => event.kind === 'press');
  if (press?.props?.role !== 'link') return false;
  if (press !== recent[recent.length - 1] && leaveAt - press.at > LINK_PRESS_MS) return false;
  return after.some(event => openedSoon(event, leaveAt) && event.props?.navigation !== 'reload');
};
/** Whether a change was followed by submit/navigation rather than abandoned. */
const submittedChange = (recent: readonly FeedbackEvent[], changedIndex: number, leaveAt: number, after?: readonly FeedbackEvent[]) => {
  if (after?.some(event => openedSoon(event, leaveAt))) return true;
  return recent.slice(changedIndex + 1).some(submittedPress);
};

/**
 * Why a leave was sudden, or null. `before` is the session's events in the
 * window before the leave, oldest first; `session.firstPage` is when its first
 * page was seen, when it is not among them. `about` is what the issue groups
 * on: an error's message normalized, a control's or field's name as the client
 * records it, or the path; never words a person wrote.
 */
export function suddenLeaveReason(
  before: readonly FeedbackEvent[],
  leave: FeedbackEvent,
  session: { account: string | null; firstPage?: number | null; after?: readonly FeedbackEvent[] },
): { reason: SuddenLeaveReason; about: string } | null {
  const within = before.filter(event => event.at >= leave.at - SUDDEN_LEAVE_WINDOW && event.at <= leave.at);
  // A new page (including a reload of the same path) starts a new visit.
  // Delayed diagnostics retain their original path and cannot implicate another page.
  let pageIndex = -1;
  for (let index = within.length - 1; index >= 0; index--) {
    if (within[index].kind === 'page') { pageIndex = index; break; }
  }
  const recent = within.slice(Math.max(0, pageIndex)).filter(event => event.path === leave.path);
  const rage = latest(recent, event => event.kind === 'error' && event.props?.source === 'rage-click');
  if (rage) return { reason: 'rage-click', about: normalizeMessage(rage.name) };
  const error = latest(recent, event => event.kind === 'error' && !BROWSER_NOTIFICATIONS.some(message => message === event.name) && !isDesignFinding(event));
  if (error) return { reason: 'after-error', about: normalizeMessage(error.name) };

  // The same control pressed three times or more, and nothing came of it: no page or step after the first press.
  // "private" names every control inside a private region, so it never shows one control was pressed again.
  const presses = new Map<string, number[]>();
  recent.forEach((event, index) => { if (event.kind === 'press' && event.name !== PRIVATE_CONTROL && !appliesOnPress(event)) presses.set(event.name, [...(presses.get(event.name) ?? []), index]); });
  let stuck: { name: string; count: number; last: number } | null = null;
  for (const [name, indexes] of presses) {
    if (indexes.length < 3 || recent.slice(indexes[0] + 1).some(moved)) continue;
    const last = indexes[indexes.length - 1];
    if (!stuck || indexes.length > stuck.count || (indexes.length === stuck.count && last > stuck.last)) stuck = { name, count: indexes.length, last };
  }
  if (stuck) return { reason: 'stuck', about: stuck.name };

  const changes = recent.map((event, index) => ({ event, index })).filter(({ event }) => event.kind === 'change');
  const passwordChanges = new Set(changes.filter(({ event }) => event.props?.role === 'input:password').map(({ event }) => event.at));
  const autocompletedAt = new Set(changes.filter(({ event }) =>
    (event.props?.role === 'input:email' || event.props?.role === 'input:text') && passwordChanges.has(event.at)
  ).map(({ event }) => event.at));
  const changed = latest(changes, ({ event }) => {
    const role = String(event.props?.role);
    return !APPLIED_AS_CHOSEN.includes(role) && !(autocompletedAt.has(event.at) && CREDENTIAL_FIELDS.includes(role));
  });
  if (changed && !recent.slice(changed.index + 1).some(moved) && !submittedChange(recent, changed.index, leave.at, session.after))
    return { reason: 'unsaved', about: changed.event.name };

  if (followedLink(recent, leave.at, session.after)) return null;

  const path = leavePath(leave.path);
  if (leave.props?.loading) return { reason: 'while-loading', about: path };

  // A bounce is a signed-in person who tried something (a press) and was gone within seconds; a quick look that presses nothing is ordinary use.
  const firstPage = session.firstPage ?? recent.find(event => event.kind === 'page')?.at ?? null;
  if (session.account && firstPage !== null && firstPage <= leave.at && leave.at - firstPage <= BOUNCE_MS
      && recent.some(event => event.kind === 'press')
      && !recent.some(event => event.kind === 'step' && event.props?.source !== 'rage-click')) return { reason: 'bounce', about: path };
  return null;
}

const cut = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
/** A path as a title shows it: ids and numbers as an ellipsis. */
const shownPath = (path: string) => cut(leavePath(path).replace(/<(?:id|n|url)>/g, '…'), 40);

/** An investigate issue's title in plain words, under 120 characters. */
export function suddenLeaveTitle(reason: SuddenLeaveReason, about: string, path: string): string {
  const where = shownPath(path);
  const name = cut(about, 32);
  switch (reason) {
    case 'rage-click': return `Left suddenly after rage clicks on ${where}`;
    case 'after-error': return `Left suddenly after an error on ${where}`;
    case 'stuck': return `Left suddenly, stuck pressing "${name}" on ${where}`;
    case 'unsaved': return `Left suddenly with unsaved changes to "${name}" on ${where}`;
    case 'while-loading': return `Left suddenly while loading ${where}`;
    case 'bounce': return `Left within ${BOUNCE_MS / 1000} s of arriving on ${where}`;
  }
}
