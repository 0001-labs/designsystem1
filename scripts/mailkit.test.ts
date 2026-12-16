import assert from 'node:assert/strict';
import test from 'node:test';
import { emailColours, emailMessage } from '../ds1/extensions/mailkit/index';

const message = { product: 'Example', homeUrl: 'https://example.com', title: 'Example', paragraphs: ['Text'], action: { label: 'Open', href: 'https://example.com' }, fontUrl: 'https://example.com/font.woff2' };
const firstStyles = (html: string) => html.match(/<style>([\s\S]*?)<\/style>/)![1]!;

test('the phone sizes come first and fit the 8,192 characters Gmail accepts', () => {
  for (const colours of [undefined, emailColours('#00204f', '#e7e19e')]) {
    const styles = firstStyles(emailMessage({ ...message, colours }).html);
    assert.match(styles, /max-width:559\.98px/);
    assert.ok(styles.length < 8192, `The first style block has ${styles.length} characters`);
  }
});

test('page colours reach the paper, text and action, with readable ink', () => {
  const colours = emailColours('#f7f6f3', '#a9a59f')!;
  assert.notEqual(colours.ink, '#a9a59f');
  const { html } = emailMessage({ ...message, colours });
  assert.ok(html.includes(`background-color:${colours.paper}`) && html.includes(`color:${colours.ink}`));
  assert.ok(!html.includes('#2a2a2a') && !html.includes('#99ff73'));
  assert.equal(emailColours('red;}', '#000000'), undefined);
});
