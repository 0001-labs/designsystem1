const view = (measure: number, body: string) => `<ds-view layout="column" measure="${measure}">
<article data-ds-prose data-ds-surface style="--ds-display-text-size:40px;">
${body}
</article>
</ds-view>`;

export const HTML_EXAMPLES = [
  { id: 'article', title: 'An article', description: 'A page for reading: headings, paragraphs, a list and one picture in plain HTML.', body: view(29, `<h1>Make a corner for reading. Start with the light.</h1>
<p>You do not need a library, or even a whole room. One good seat by a window is enough, and most homes already have it.</p>
<figure>
<img src="/examples/images/room.jpg" alt="A wooden folding chair with a cane seat, beside long white curtains" width="1200" height="900" style="display:block; width:100%; aspect-ratio:4 / 3; object-fit:cover; object-position:50% 75%">
<figcaption>A folding chair is enough. The curtain softens the light.</figcaption>
</figure>
<h2>Sit beside the window</h2>
<p>Turn the chair so daylight falls over your shoulder and onto the page. Facing the window tires your eyes, and sitting with your back to it puts the book in your own shadow.</p>
<h2>Keep three things within reach</h2>
<p>Every time you get up, the book has to win you back. Put these beside the chair before you sit down:</p>
<ul>
<li>A lamp, for when the daylight goes</li>
<li>Somewhere to set down a cup</li>
<li>The book after this one</li>
</ul>
<h2>Leave the phone in another room</h2>
<p>Face down on the table is still too close. Put it where you would have to stand up to fetch it, and tell anyone who might worry that you will be an hour.</p>
<h2>Stop in the middle of a page</h2>
<p>Close the book while you still want to know what happens. Tomorrow you will sit down without having to decide to.</p>`) },
  { id: 'form', title: 'A form that answers', description: 'Four fields that become an invitation to a reading group, written on the page when the form is complete.', body: view(24, `<h1>Start a reading group. Write the invitation.</h1>
<form id="group" data-ds-not-prose style="display:grid; gap:var(--ds-unit)">
<ds-input label="Book" name="book" required></ds-input>
<ds-input label="Host" name="host" autocomplete="name" required></ds-input>
<ds-input label="First meeting" name="day" type="date" required></ds-input>
<ds-input multiline label="What to bring" name="bring" rows="3"></ds-input>
<div style="display:flex; flex-wrap:wrap; gap:calc(var(--ds-unit) / 2)">
<ds-button control="slotted" primary><button type="submit">Write the invitation</button></ds-button>
<ds-button control="slotted" secondary><button type="reset">Clear</button></ds-button>
</div>
<output id="invitation" style="display:block; min-height:calc(4 * var(--ds-unit)); overflow-wrap:anywhere"></output>
</form>`), script: `const form = document.querySelector('#group');
form.addEventListener('submit', event => {
  event.preventDefault();
  const { book, host, day, bring } = Object.fromEntries(new FormData(form));
  const date = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(day));
  const things = bring.trim();
  const extra = things ? ' Please bring: ' + things + (/[.!?]$/.test(things) ? '' : '.') : '';
  document.querySelector('#invitation').value = host.trim() + ' is starting a reading group. Read ' + book.trim() + ' and come along on ' + date + '.' + extra;
});` },
  { id: 'report', title: 'A short report', description: 'One question, its answer and the table behind it. Change a row in the script and the answer follows.', body: view(29, `<h1>Which month was busiest?</h1>
<p id="answer">June was the busiest month, with 180 visits over 12 sessions.</p>
<ds-table label="Reading room visits by month"></ds-table>
<h2>What counts as a visit</h2>
<p>One person at one session is one visit. Someone who comes to three sessions counts three times.</p>
<p>A session is an afternoon when the reading room is open. The average is visits divided by sessions.</p>`), script: `await customElements.whenDefined('ds-table');
const months = [
  { month: 'April', sessions: 8, visits: 120 },
  { month: 'May', sessions: 10, visits: 156 },
  { month: 'June', sessions: 12, visits: 180 },
];
const sum = key => months.reduce((total, row) => total + row[key], 0);
const withAverage = row => ({ ...row, average: (row.visits / row.sessions).toFixed(1) });
const busiest = months.reduce((most, row) => row.visits > most.visits ? row : most);
const table = document.querySelector('ds-table');
table.columns = [
  { key: 'month', label: 'Month' },
  { key: 'sessions', label: 'Sessions', numeric: true },
  { key: 'visits', label: 'Visits', numeric: true },
  { key: 'average', label: 'Average', numeric: true },
];
table.data = months.map(withAverage);
table.footer = withAverage({ month: 'Total', sessions: sum('sessions'), visits: sum('visits') });
document.querySelector('#answer').textContent = busiest.month + ' was the busiest month, with ' + busiest.visits + ' visits over ' + busiest.sessions + ' sessions.';` },
  { id: 'reference', title: 'A page of answers', description: 'The facts most visitors need, then a folded answer to each question.', body: view(29, `<h1>Visit the reading room. Borrow a book.</h1>
<dl>
<dt>Open</dt><dd>Tuesday to Sunday, 10:00 to 18:00</dd>
<dt>Way in</dt><dd>Through the garden gate, ground floor</dd>
<dt>Loans</dt><dd>Three weeks, up to five books</dd>
</dl>
${[
    ['Visiting', [
      ['Do I need to book a seat?', 'No. Take any free chair, and stay as long as we are open.'],
      ['Can I bring a group?', 'Yes, up to twelve people. Ask at the desk the day before so we can set out chairs.'],
      ['Can I eat and drink?', 'Yes to drinks with a lid. Please keep food in the garden.'],
    ]],
    ['Borrowing', [
      ['Can I keep a book longer?', 'Yes, for three more weeks if nobody is waiting for it. Tell the desk before it is due.'],
      ['Is there a fine if I am late?', 'No. We ask for the book back, and you can borrow again once it is here.'],
      ['Do I pay for a lost book?', 'No, if you bring us another copy. Any edition will do.'],
    ]],
  ].map(([name, questions]) => `<h2>${name}</h2>\n${(questions as string[][]).map(([question, answer]) => `<ds-accordion literal summary="${question}" style="--ds-accordion-width:100%"><p slot="details">${answer}</p></ds-accordion>`).join('\n')}`).join('\n')}`) },
] as const;

export function exampleDocument(example: typeof HTML_EXAMPLES[number]): string {
  const script = 'script' in example ? `\n<script type="module">\n${example.script}\n</script>` : '';
  const title = /<h1>([^<]+)/.exec(example.body)?.[1] ?? example.title;
  const body = example.body.replaceAll('src="/', 'src="https://designsystem1.com/');
  return `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${title}</title>\n<link rel="stylesheet" href="https://designsystem1.com/ds1.css">\n<script>window.DS_ONE_I18N = { autoLoad: false };</script>\n<script type="module" blocking="render" src="https://designsystem1.com/ds1.js"></script>\n<style>body { background: var(--ds-paper, #f4f4f4); }</style>\n</head>\n<body>\n${body}${script}\n</body>\n</html>\n`;
}
