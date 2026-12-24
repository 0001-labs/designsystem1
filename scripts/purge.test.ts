import assert from 'node:assert/strict';
import test from 'node:test';
import { namesInModule, namesInPage, namesInScript, purge } from '../ds1/purge.mjs';

const keeps = (css: string, source: string, expected: string) => assert.equal(purge(css, source), expected);

test('a rule stays when a source names its class, element or attribute', () => {
  keeps('.ds-a{x:1}.ds-b{x:2}', '<p class="ds-a">', '.ds-a{x:1}');
  keeps('.ds-a,.ds-b{x:1}', 'ds-b', '.ds-b{x:1}');
  keeps('ds-row{x:1}.ds-row{x:2}', '<ds-row></ds-row>', 'ds-row{x:1}');
  keeps('[data-ds-shape=round]{x:1}[data-ds-edge]{x:2}', 'root.dataset.dsShape = shape', '[data-ds-shape=round]{x:1}');
  keeps('p{x:1}.mine{x:2}.ds-a{x:3}', '', 'p{x:1}.mine{x:2}');
  keeps('.ds-button{x:1}', 'import "library/ds1/2-core/ds-button"', '');
});

test('a selector list needs one match and an exclusion needs none', () => {
  keeps(':is(.ds-a,.ds-b) p{x:1}:is(.ds-a,.ds-c){x:2}p:not(.ds-a){x:3}', 'ds-b', ':is(.ds-a,.ds-b) p{x:1}p:not(.ds-a){x:3}');
  keeps('.ds-b:has(> .ds-a){x:1}::view-transition-old(ds-nav){x:2}', 'ds-b', '::view-transition-old(ds-nav){x:2}');
  keeps('[class*=ds-text]{x:1}[class*="ds-text--"]{x:2}', '', '[class*=ds-text]{x:1}[class*="ds-text--"]{x:2}');
});

test('nested rules, conditions, strings and comments survive', () => {
  keeps('@media (width>1px){.ds-a{x:1}}@media print{.ds-b{x:1}}', 'ds-b', '@media print{.ds-b{x:1}}');
  keeps('.ds-b{&:hover{x:1}.ds-a &{x:2}}', 'ds-b', '.ds-b{&:hover{x:1}}');
  keeps('/*! licence */.ds-b{x:url(data:a;b,{)}/* .ds-a */.ds-b{content:"}.ds-a{"}', 'ds-b', '/*! licence */.ds-b{x:url(data:a;b,{)}/* .ds-a */.ds-b{content:"}.ds-a{"}');
  keeps('@layer a,b;@import "x.css";', '', '@layer a,b;@import "x.css";');
  keeps("p{x:calc(1px /* it's one */ + 1px)}p{x:url(//a.b/*/c)}.ds-a{x:1}", '', "p{x:calc(1px /* it's one */ + 1px)}p{x:url(//a.b/*/c)}");
  keeps('p{x:1}}.ds-b{x:2}p{x:3}', 'ds-b', 'p{x:1}}.ds-b{x:2}p{x:3}');
});

test('a layer keeps its place when its rules go', () => {
  keeps('@layer low{.ds-a{x:1}}@layer high{p{x:1}}@layer low{p{x:2}}', '', '@layer low;@layer high{p{x:1}}@layer low{p{x:2}}');
});

test('a token stays when something that stays reads it', () => {
  keeps(':root{--ds-a:var(--ds-b);--ds-b:1;--ds-c:2;--mine:3}p{color:var(--ds-a)}', '', ':root{--ds-a:var(--ds-b);--ds-b:1;--mine:3}p{color:var(--ds-a)}');
  keeps(':root{--ds-a:1;--ds-b:2}.ds-x{color:var(--ds-a)}', 'width: var(--ds-b)', ':root{--ds-b:2}');
  keeps(':root{--ds-a:1}', 'style="--ds-a: 2"', '');
  keeps(':root{--ds-a:1;--ds-b:2;--ds-c:3}@container style(--ds-a: 1){p{x:if(style(--ds-b: 2): 1; else: 2)}}', '', ':root{--ds-a:1;--ds-b:2}@container style(--ds-a: 1){p{x:if(style(--ds-b: 2): 1; else: 2)}}');
});

test('names joined from parts keep everything they could become', () => {
  keeps('.ds-b{x:1}.ds-b--big{x:2}.ds-c--big{x:3}', '`ds-b--${size}`', '.ds-b--big{x:2}');
  keeps('.ds-b{x:1}.ds-b--big{x:2}.ds-c--big{x:3}', "const base = 'ds-b'; `${base}--${size}`", '.ds-b{x:1}.ds-b--big{x:2}');
  for (const source of ['class="ds-b--{size}"', 'class="ds-b--{{ $size }}"', 'class="ds-b--<%= size %>"', "const start = 'ds-b--'; start + size"]) keeps('.ds-b--big{x:1}.ds-c--big{x:2}', source, '.ds-b--big{x:1}');
  keeps('.ds-b__top--big{x:1}.ds-b__top--small{x:2}', "`ds-b__top${big ? '--big' : ''}`", '.ds-b__top--big{x:1}');
  keeps(':root{--ds-sky:1;--ds-title-color:2;--ds-mud:3}', "`var(--ds-${name})`; ['sky', titleColor]", ':root{--ds-sky:1;--ds-title-color:2}');
  keeps('.ds-sky{x:1}.ds-mud{x:2}', "'ds-' + name; const names = ['sky']", '.ds-sky{x:1}');
});

test('a page names what its tags and scripts use, not what its text or styles mention', () => {
  const page = '<style>.ds-a{x:1}</style><!-- <p class="ds-b"> --><p class="ds-c" title="a > b" data-ds-edge>ds-d</p><script>el.className = "ds-e"</script>';
  keeps('.ds-a{x:1}.ds-b{x:1}.ds-c{x:1}[data-ds-edge]{x:1}.ds-d{x:1}.ds-e{x:1}', namesInPage(page), '.ds-c{x:1}[data-ds-edge]{x:1}.ds-e{x:1}');
});

test('a library module names what it writes on the page, not what it styles inside itself', () => {
  const module = 'static styles = css`.ds-a{color:var(--ds-ink)}`; render() { return html`<i class="ds-b">`; } connect() { this.classList.add("ds-c"); }';
  keeps(':root{--ds-ink:1;--ds-mud:2}.ds-a{x:1}.ds-b{x:1}.ds-c{x:1}', namesInModule('dist/2-core/ds-x.js', module), ':root{--ds-ink:1}.ds-c{x:1}');
});

test('a built script names every class it writes, whether or not it holds components', () => {
  const css = '.ds-a{x:1}.ds-b{x:1}.ds-c{x:1}.ds-d{x:1}';
  keeps(css, namesInScript('const look="ds-a";document.querySelector(".ds-b");el.className="ds-c"'), '.ds-a{x:1}.ds-c{x:1}');
  keeps(css, namesInScript('class X extends L{static styles=s`.ds-a{color:red}`}customElements.define("ds-x",X);h`<i class="ds-b">`;el.classList.add("ds-c")'), '.ds-b{x:1}.ds-c{x:1}');
});
