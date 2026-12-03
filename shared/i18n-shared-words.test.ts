import { beforeEach, expect, test, vi } from 'vite-plus/test';

const LANGUAGES = ['da', 'de', 'en', 'es', 'fi', 'fr', 'is', 'it', 'ja', 'ko', 'nb', 'pt', 'pt-BR', 'sv', 'zh'];

const requested: string[] = [];

beforeEach(() => {
  requested.length = 0;
  vi.resetModules();
  for (const code of LANGUAGES) {
    vi.doMock(`../ds1/1-root/translations/${code}.json`, () => {
      requested.push(code);
      return { default: { [code]: { Save: `Save in ${code}` } } };
    });
  }
});

test('Danish loads only the da and en word files', async () => {
  const i18n = await import('../ds1/1-root/i18n');
  i18n.setLanguage('da', { remember: false });
  await i18n.loadSharedWords();
  expect([...requested].sort()).toEqual(['da', 'en']);
  expect(i18n.textInLanguage('Save', 'da')).toBe('Save in da');
  expect(i18n.textInLanguage('Save', 'en')).toBe('Save in en');
});

test('Portuguese brings its related variant and English, nothing else', async () => {
  const i18n = await import('../ds1/1-root/i18n');
  i18n.setLanguage('pt', { remember: false });
  await i18n.loadSharedWords();
  expect([...requested].sort()).toEqual(['en', 'pt', 'pt-BR']);
});

test('Nynorsk has no file of its own: it takes Bokmål and English', async () => {
  const i18n = await import('../ds1/1-root/i18n');
  i18n.setLanguage('nn', { remember: false });
  await i18n.loadSharedWords();
  expect([...requested].sort()).toEqual(['en', 'nb']);
});

test('switching language loads the new language once and keeps the old words', async () => {
  const i18n = await import('../ds1/1-root/i18n');
  i18n.setLanguage('da', { remember: false });
  await i18n.loadSharedWords();
  i18n.setLanguage('sv', { remember: false });
  await i18n.loadSharedWords();
  i18n.setLanguage('da', { remember: false });
  await i18n.loadSharedWords();
  expect([...requested].sort()).toEqual(['da', 'en', 'sv']);
  expect(i18n.textInLanguage('Save', 'sv')).toBe('Save in sv');
  expect(i18n.textInLanguage('Save', 'da')).toBe('Save in da');
});
