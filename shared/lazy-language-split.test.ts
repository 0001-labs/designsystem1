// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test';

vi.hoisted(() => { globalThis.fetch = async () => new Response('{}'); });

const TRANSLATE = Symbol.for('design-system-1.translate');
const registry = globalThis as unknown as Record<symbol, unknown>;

beforeEach(() => {
  vi.resetModules();
  delete registry[TRANSLATE];
});
afterEach(() => document.body.replaceChildren());

test('a literal ds-text and a plain ds-button render without loading the language system', async () => {
  await import('../ds1/2-core/ds-text');
  await import('../ds1/2-core/ds-button');
  document.body.innerHTML = '<ds-text literal text="Hello"></ds-text><ds-button>Save</ds-button>';
  const text = document.querySelector('ds-text')!;
  await text.updateComplete;
  await document.querySelector('ds-button')!.updateComplete;
  expect(text.shadowRoot!.textContent).toBe('Hello');
  expect(registry[TRANSLATE]).toBeUndefined();
});

test('a split ds-button loads its segments on demand and renders them', async () => {
  let loaded = false;
  vi.doMock('../ds1/2-core/button-split', async (importActual) => {
    loaded = true;
    return importActual();
  });
  await import('../ds1/2-core/ds-button');
  document.body.innerHTML = '<ds-button>Plain</ds-button>';
  await document.querySelector('ds-button')!.updateComplete;
  expect(loaded).toBe(false);
  document.body.innerHTML = '<ds-button split literal options="a:One,b:Two" value="a"></ds-button>';
  const split = document.querySelector('ds-button')!;
  await split.updateComplete;
  expect(loaded).toBe(true);
  expect([...split.shadowRoot!.querySelectorAll('button')].map((button) => button.getAttribute('value'))).toEqual(['a', 'b']);
  vi.doUnmock('../ds1/2-core/button-split');
});

test('a keyed ds-text loads the words, translates and follows a language switch', async () => {
  await import('../ds1/2-core/ds-text');
  document.body.innerHTML = '<ds-text text="greeting"></ds-text>';
  const text = document.querySelector('ds-text')!;
  expect(registry[TRANSLATE]).toBeUndefined();
  await text.updateComplete;
  expect(registry[TRANSLATE]).toBeTypeOf('function');
  const i18n = await import('../ds1/1-root/i18n');
  i18n.loadTranslations({ en: { greeting: 'Hello' }, da: { greeting: 'Hej' } });
  i18n.setLanguage('en', { remember: false });
  await text.updateComplete;
  expect(text.shadowRoot!.textContent).toBe('Hello');
  i18n.setLanguage('da', { remember: false });
  await text.updateComplete;
  expect(text.shadowRoot!.textContent).toBe('Hej');
});

test('a keyed ds-text translates at once when the language system is already loaded', async () => {
  const i18n = await import('../ds1/1-root/i18n');
  i18n.loadTranslations({ en: { farewell: 'Goodbye' } });
  i18n.setLanguage('en', { remember: false });
  await import('../ds1/2-core/ds-text');
  document.body.innerHTML = '<ds-text text="farewell"></ds-text>';
  const text = document.querySelector('ds-text')!;
  await text.updateComplete;
  expect(text.shadowRoot!.textContent).toBe('Goodbye');
});

test('words fall back to the English key and load the language system only when the page names a table', async () => {
  const words = await import('../ds1/1-root/words');
  expect(words.getText('Close')).toBe('Close');
  expect(words.getText('{count} items', { count: 3 })).toBe('3 items');
  expect(registry[TRANSLATE]).toBeUndefined();
  window.DS_ONE_TRANSLATIONS = { da: { Close: 'Luk' } };
  words.getText('Close');
  await words.loadLanguages();
  expect(typeof registry[TRANSLATE]).toBe('function');
  delete window.DS_ONE_TRANSLATIONS;
});
