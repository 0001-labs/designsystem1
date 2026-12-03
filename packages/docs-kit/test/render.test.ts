import { describe, expect, test } from 'vite-plus/test';
import { Fragment, jsx, raw, type Component } from '../src/jsx-runtime';
import { render } from '../src/render';
import { scopeCss } from '../src/css-scope';

const page = { url: new URL('https://example.test/a/') };

describe('render', () => {
  test('attributes follow the HTML rules for booleans, lists and styles', async () => {
    const { html } = await render(jsx('div', { hidden: true, 'data-on': true, resizable: true, open: false, draggable: false, 'class:list': ['a', { b: true, c: false }], style: { marginTop: '1px', '--x': 2 }, title: `a "b" & c's` }), page);
    expect(html).toBe(`<div hidden data-on resizable="true" draggable="false" class="a b" style="margin-top:1px;--x:2" title="a &quot;b&quot; &amp; c's"></div>`);
  });

  test('void elements close themselves and raw text elements keep their text', async () => {
    const { html } = await render([jsx('br', {}), jsx('script', { children: 'a < b' }), jsx('p', { children: 'a < b' })], page);
    expect(html).toBe('<br><script>a < b</script><p>a &lt; b</p>');
  });

  test('set:html writes markup as it is, on elements and fragments', async () => {
    const { html } = await render([jsx('div', { 'set:html': '<b>x</b>' }), jsx(Fragment, { 'set:html': raw('<i>y</i>') })], page);
    expect(html).toBe('<div><b>x</b></div><i>y</i>');
  });

  test('components take named slots and fall back when a slot is empty', async () => {
    const Card: Component = ({ Slot, slots }) => jsx('section', { children: [jsx(Slot, { name: 'title', children: 'Untitled' }), jsx(Slot, {}), slots.has('foot') ? 'has foot' : 'no foot'] });
    const { html } = await render(jsx(Card, { children: [jsx('h2', { slot: 'title', children: 'T' }), ' ', jsx('p', { children: 'body' })] }), page);
    expect(html).toBe('<section><h2>T</h2> <p>body</p>no foot</section>');
  });

  test('a scope marks its own elements and the slot content it passes on, not a child component\'s template', async () => {
    const Child: Component = ({ Slot }) => jsx('div', { class: 'child', children: jsx(Slot, {}) });
    const Parent: Component = ({ scope }) => scope('p1', jsx('section', { children: jsx(Child, { children: jsx('span', { children: 'x' }) }) }));
    const { html } = await render(jsx(Parent, {}), page);
    expect(html).toBe('<section class="c-p1"><div class="child"><span class="c-p1">x</span></div></section>');
  });

  test('components register their scripts and styles once', async () => {
    const A: Component = ({ use }) => { use({ scripts: ['/a.ts'], styles: ['/a.css'] }); return 'a'; };
    expect(await render([jsx(A, {}), jsx(A, {})], page)).toEqual({ html: 'aa', scripts: ['/a.ts'], styles: ['/a.css'] });
  });
});

describe('scopeCss', () => {
  test('scopes every compound, before pseudo-elements, and leaves :global and keyframes alone', () => {
    expect(scopeCss('.a > .b::before, :global(.c) .d { x: 1 } @media (min-width: 1px) { .e:hover { x: 2 } } @keyframes k { from { x: 0 } }', 'z'))
      .toBe('.a:where(.c-z) > .b:where(.c-z)::before, .c .d:where(.c-z) { x: 1 } @media (min-width: 1px) { .e:hover:where(.c-z) { x: 2 } } @keyframes k { from { x: 0 } }');
  });
});
