---
title: Languages
description: One language list for every product, the words, the translations file format, language-aware addresses, the Convex validator and the picker
---

Design system 1 owns languages for every product built on it: the list of languages, choosing and remembering one, looking words up, the shared interface words, addresses that carry a language, the server's check and the picker. Each product keeps its own words in its own translations file, in the format below.

## The list and a product's subset

There is one list, `LANGUAGES` (`ds1/1-root/i18n.ts`):

| Code | English name | Own name |
| --- | --- | --- |
| `da` | Danish | Dansk |
| `de` | German | Deutsch |
| `en` | English | English |
| `es` | Spanish | Español |
| `fi` | Finnish | Suomi |
| `fr` | French | Français |
| `is` | Icelandic | Íslenska |
| `it` | Italian | Italiano |
| `ja` | Japanese | 日本語 |
| `ko` | Korean | 한국어 |
| `nb` | Norwegian Bokmål | Norsk bokmål |
| `nn` | Norwegian Nynorsk | Norsk nynorsk |
| `no` | Norwegian | Norsk |
| `pt` | Portuguese | Português |
| `pt-BR` | Brazilian Portuguese | Português (Brasil) |
| `sv` | Swedish | Svenska |
| `zh` | Chinese | 中文 |

`LANGUAGE_METADATA[code]` holds each one's `label`, `nativeLabel` and `aliases`. The file has no browser code, so a product's backend imports it too.

A product turns on the languages it translates, once, at startup:

```javascript
import { configureI18n } from "@0001-labs/design-system-1";

configureI18n({
  languages: ["en", "da", "ja"],
  sharedWords: true,
});
```

`pickLanguages(codes)` gives any set of codes back as members of the list, in the list's order.

### Reading a language

`normalizeLanguage(input, fallback = "en", languages = LANGUAGES)` reads whatever a browser, an address or a saved setting calls a language: `da-DK`, `nb_NO`, `pt-br`, or a browser's list (`"nl-NL,sv;q=0.9"`, the first language it knows wins). Given the product's languages, a relative stands in for a language the product lacks: with `["en", "nb", "pt-BR"]`, `no` and `nn` read as `nb`, and `pt` as `pt-BR`. Pass `null` as the fallback to tell when nothing matched. `isLanguage(value)` tells whether a value is a code exactly as the list writes it.

## Choosing and remembering a language

```javascript
import { setLanguage, currentLanguage } from "@0001-labs/design-system-1";

setLanguage("da");
currentLanguage.value; // "da"
```

`setLanguage` remembers the choice in `localStorage` (under `language`, or the `storageKey` the product configures), sets the document's `lang`, fetches the language's words when they come a file at a time, and announces `language-changed` on `window` with `{ language }` as its detail.

`setLanguage(language, { remember: false })` changes the language for this page alone, without storing it: a preview, or a language the page was asked for.

### Where `lang` goes

`lang` follows the language on the document's root by default. A page that embeds a surface in another language than its own, such as a prototype in Japanese on a page written in English, keeps it on that surface:

```javascript
configureI18n({ langTarget: document.querySelector(".prototype") });
```

`langTarget: false` writes `lang` nowhere. With either, the [theme head script](/1-root/theming-reference/#before-the-first-paint) leaves the root's `lang` alone too.

On a first visit the language is the browser's, as one the product speaks: the first of the browser's languages that fits, a relative standing in. A stored choice is read the same way, so a saved `pt` becomes `pt-BR` in a product that speaks only Brazilian Portuguese.

## Translating

```javascript
import { translate } from "@0001-labs/design-system-1";

translate("Save");                                   // "Gem" in Danish
translate("Hello {name}", { name: "Ada" });          // placeholders filled
translate("auth.sentTo", { email: "ada@0001.dev" }); // {{email}} too
```

`translate(key, params?)`, `getText(key, params?)` and `textInLanguage(key, language, params?)` fill placeholders written `{name}` and `{{name}}` alike. A placeholder without a value stays as written. `hasTranslation(key, language?)` tells whether any table has the key.

In markup, `ds-text` shows a key's text and follows the language:

```html
<ds-text text="Save"></ds-text>
```

### The fallback order

A word is looked up in:

1. the language itself (`ja-JP`);
2. its primary subtag (`ja`);
3. its relatives: `nb`, `no` and `nn` for each other, `pt` and `pt-BR` for each other;
4. English (`en`);
5. the key itself.

In each language, the product's words come before the shared words, so a product's own text always wins, and a shared word in the reader's language still beats the product's English.

## The shared words

Design system 1 carries the interface words every product shares, in `ds1/1-root/translations/<language>.json`, keyed by the English sentence:

- buttons: Save, Cancel, Delete, Close, Back, Next, Done, Continue, Search, Edit, Yes, No;
- actions: Try again, Undo, Redo, Copy, Copy link, Remove, Rename, Duplicate, Download, Refresh, Open, Send, Clear;
- states and names: Saved, Saving…, Untitled, Account;
- sign-in: Sign in, Sign out, Email, Password;
- empty states: Nothing here yet;
- dates: Today, Yesterday, Tomorrow;
- settings: Settings, Language, Theme, Light, Dark, Note, Page and the accent colours `ds-cycle` shows;
- `ds-message`'s words;
- the language names (`translate("Japanese")`).

Use them rather than a word of the product's own: "Try again" after a failure, never a local "Retry", and Close for a dismiss button. They are translated into every language of the list except `nn` and `no`, which read `nb`'s; a word left out of a language reads English. Turn them on with `configureI18n({ sharedWords: true })` (or `await loadSharedWords()`). They arrive in chunks of their own, one per language: the reader's language, the languages it falls back to and English, never all fifteen, and a language switch fetches only the new one. Products that do not use them do not carry them, and they never change which languages a product offers.

A component with many words of its own keeps them beside it, as `ds-sheet` does in `ds1/3-unit/sheet/words/`. It adds them with `addWords(files)` from `1-root/word-files`, so only pages with that component load them.

## Language-aware addresses

`/ja/pricing` is the pricing page in Japanese, `/pricing` the same page in the default language. The functions are pure, for a browser, a Worker or a test alike (`ds1/1-root/i18n.ts`):

```javascript
import {
  parseLanguagePath,
  withLanguagePrefix,
  stripLanguagePrefix,
  isLanguageSlug,
} from "@0001-labs/design-system-1";

parseLanguagePath("/ja/pricing"); // { language: "ja", restPath: "/pricing" }
withLanguagePrefix("/pricing", "pt-BR"); // "/pt-br/pricing"
withLanguagePrefix("/ja/pricing", "en"); // "/pricing"
stripLanguagePrefix("/ja/pricing"); // "/pricing"
```

## The picker

```html
<ds-cycle type="language"></ds-cycle>
```

The language cycle goes through the product's languages, each shown by its own name, sets the language on a press and follows it when something else changes it. See [Cycle](/2-core/cycle/#the-language-picker).

## Dates, numbers and money

Dates, numbers and money follow it too. See [Formatting](/1-root/formatting/).

See the [Languages reference](/1-root/languages-reference/) for the translations file format, per-language files, words in a TypeScript module, the language an address names, checking a language on a server and options.
