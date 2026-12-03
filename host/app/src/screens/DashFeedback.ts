import { html, nothing } from 'lit';
import { AppElement, defineElement } from '../lib/element';
import { button } from '../lib/ui';
import { formatDateTime, formatNumber } from '@0001-labs/design-system-1/ds1/1-root/i18n';
import '@0001-labs/design-system-1/ds1/2-core/ds-stat';
import '@0001-labs/design-system-1/ds1/2-core/ds-text';
import '@0001-labs/design-system-1/ds1/3-unit/ds-tabs';

interface Totals { visitors: number; accounts: number; sessions: number; events: number; errors: number; recorded?: number }
export interface FeedbackOverview { issues?: { open: number }; totals: Totals; today: Totals }
export interface FeedbackPath { path: string; views: number; visitors: number; sessions: number }
export interface FeedbackError { name: string; count: number; sessions: number; last: number; last_path: string }
export interface FeedbackSession { id: string; visitor: string; account: string | null; device: string | null; started: number; last: number; pages: number; errors: number; first_path: string | null; country: string | null; city: string | null; replay: number }
interface Feedback { overview: FeedbackOverview; paths: FeedbackPath[]; errors: FeedbackError[]; sessions: FeedbackSession[] }

export const FEEDBACK_PERIODS = [7, 30, 90] as const;
const FULL_VIEW = 'https://system.0001.dev/system/feedback?product=ds1';
const count = (value: number) => formatNumber(value);
const length = (session: FeedbackSession) => { const seconds = Math.max(0, Math.round((session.last - session.started) / 1000)); return seconds < 60 ? `${seconds} s` : `${Math.round(seconds / 60)} min`; };
const place = (session: FeedbackSession) => [session.city, session.country].filter(Boolean).join(', ');

export class DashFeedback extends AppElement {
  static properties = { days: { state: true }, feedback: { state: true }, error: { state: true } };
  declare days: number;
  declare feedback: Feedback | null;
  declare error: string;
  #request?: AbortController;
  constructor() { super(); this.days = 7; this.feedback = null; this.error = ''; }
  override connectedCallback() { super.connectedCallback(); void this.load(); }
  override disconnectedCallback() { this.#request?.abort(); super.disconnectedCallback(); }
  async load() {
    this.#request?.abort(); const request = this.#request = new AbortController();
    this.error = '';
    try {
      const read = async <T,>(name: string): Promise<T> => {
        const response = await fetch(`/api/feedback/${name}?days=${this.days}`, { cache: 'no-store', signal: request.signal });
        if (response.status === 401 || response.status === 403) throw new Error('Feedback is private to the studio owner. Reload to sign in again.');
        if (!response.ok) throw new Error('Feedback could not be read. Try again.');
        return await response.json() as T;
      };
      const [overview, paths, errors, sessions] = await Promise.all([read<FeedbackOverview>('overview'), read<FeedbackPath[]>('paths'), read<FeedbackError[]>('errors'), read<FeedbackSession[]>('sessions')]);
      if (!request.signal.aborted) this.feedback = { overview, paths, errors, sessions };
    } catch (error) { if (!request.signal.aborted) this.error = (error as Error).message; }
  }
  choose(days: number) { if (days === this.days) return; this.days = days; this.feedback = null; void this.load(); }
  override render() {
    const feedback = this.feedback;
    return html`<div class="dash-feedback">
      <div class="system-line"><ds-tabs role="group" aria-label="Period">${FEEDBACK_PERIODS.map(days => button(`${days} days`, () => this.choose(days), { secondary: false, active: days === this.days, pressed: days === this.days }))}</ds-tabs><a class="ds-link" href=${FULL_VIEW} target="_blank" rel="noopener">Sessions, recordings and speed</a></div>
      ${this.error ? html`<ds-text literal tone="danger" wrap role="alert">${this.error}</ds-text>${button('Try again', () => void this.load())}` : !feedback ? html`<ds-text literal role="status">Reading feedback…</ds-text>` : this.figures(feedback)}
    </div>`;
  }
  figures({ overview, paths, errors, sessions }: Feedback) {
    const totals = overview.totals;
    if (!totals.events && !sessions.length) return html`<ds-text literal tone="muted" wrap>Nothing was reported in the last ${this.days} days.</ds-text>`;
    return html`
      <div class="dash-stats">
        <ds-stat label="People today" figure=${count(overview.today.visitors)} caption=${overview.today.accounts ? `${count(overview.today.accounts)} signed in` : 'none signed in'}></ds-stat>
        <ds-stat label=${`People, ${this.days} days`} figure=${count(totals.visitors)} caption=${`${count(totals.accounts)} signed in`}></ds-stat>
        <ds-stat label="Sessions" figure=${count(totals.sessions)} caption=${`${count(totals.events)} events`}></ds-stat>
        <ds-stat label="Errors" figure=${count(totals.errors)} tone=${totals.errors ? 'danger' : nothing}></ds-stat>
        <ds-stat label="Open issues" figure=${overview.issues ? count(overview.issues.open) : 'Unavailable'} tone=${overview.issues?.open ? 'danger' : nothing}></ds-stat>
      </div>
      ${paths.length ? html`<ds-text literal size="heading" role="heading" aria-level="2">Pages</ds-text>
        <div class="ds-table-scroll"><table class="ds-table"><thead><tr><th>Path</th><th>Views</th><th>People</th><th>Sessions</th></tr></thead><tbody>
        ${paths.map(row => html`<tr><td>${row.path}</td><td>${count(row.views)}</td><td>${count(row.visitors)}</td><td>${count(row.sessions)}</td></tr>`)}
        </tbody></table></div>` : nothing}
      ${errors.length ? html`<ds-text literal size="heading" role="heading" aria-level="2">Errors</ds-text>
        <div class="ds-table-scroll"><table class="ds-table"><thead><tr><th>Error</th><th>Times</th><th>Sessions</th><th>Last</th><th>Where</th></tr></thead><tbody>
        ${errors.map(row => html`<tr><td><ds-text literal tone="danger" wrap>${row.name}</ds-text></td><td>${count(row.count)}</td><td>${count(row.sessions)}</td><td>${formatDateTime(row.last)}</td><td>${row.last_path}</td></tr>`)}
        </tbody></table></div>` : nothing}
      <ds-text literal size="heading" role="heading" aria-level="2">Sessions</ds-text>
      ${sessions.length ? html`<div class="ds-table-scroll"><table class="ds-table"><thead><tr><th>When</th><th>Who</th><th>From</th><th>Device</th><th>First page</th><th>Pages</th><th>Errors</th><th>Length</th><th>Recorded</th></tr></thead><tbody>
        ${sessions.map(session => html`<tr><td><a class="ds-link" href=${`${FULL_VIEW}&session=${encodeURIComponent(session.id)}`} target="_blank" rel="noopener">${formatDateTime(session.started)}</a></td><td>${session.account ?? `Visitor ${session.visitor.slice(0, 6)}`}</td><td>${place(session)}</td><td>${session.device ?? ''}</td><td>${session.first_path ?? ''}</td><td>${count(session.pages)}</td><td>${count(session.errors)}</td><td>${length(session)}</td><td>${session.replay ? 'Yes' : 'No'}</td></tr>`)}
        </tbody></table></div>` : html`<ds-text literal tone="muted">No sessions yet.</ds-text>`}`;
  }
}
defineElement('ds1-dash-feedback', DashFeedback);
