---
title: Languages reference
description: Details and options for Languages, to look up after reading the guide.
---

Read the [Languages](/1-root/languages/) guide first.

## The translations file format

One format for every product's words:

```json
{
  "en": { "settings.language": "Language" },
  "da": { "settings.language": "Sprog", "Send": "Send" }
}
```

- The top level is keyed by language code from the list.
- A key is any string: the English sentence (`"Send": "Send"`) or a dotted id (`"settings.language"`). Both are the same format, and no product's words need rewriting.
- English is the fallback table. When a key is missing from `en`, the key itself is the English text: a sentence key needs no English entry; an id key needs one.
- Placeholders are `{name}` or `{{name}}`.
- Sentence case everywhere, never all caps.

By default the module loads the whole table from `./translations.json` (or the file `translationsFile`, `window.DS_ONE_TRANSLATIONS_FILE` or a `data-ds-one-translations` attribute names). A page that wants its words translated imports `1-root/i18n`, or names its table with `window.DS_ONE_I18N`, `window.DS_ONE_TRANSLATIONS`, `window.DS_ONE_TRANSLATIONS_FILE`, a `data-ds-one-translations` script, a `ds-one:translations` meta or a `ds-one-translations` link. Components that only look up their own words read them through `1-root/words`, which uses the translator once the module has loaded, shows the English key until then, and loads the module itself only when the page names a table, so a page without languages never downloads it.

`validateTranslations(file)` checks a file: errors for what cannot load (not an object of language tables, a text that is not a string), warnings for a language outside the list, an id key with no English text, and a translation whose placeholders differ from its English text's.

### Per-language files

A page can load only its own language:

```javascript
configureI18n({
  languages: ["en", "da", "ja"],
  languageFile: "/translations/{language}.json",
});
```

Each file holds one language's table, wrapped (`{ "da": { … } }`) or bare (`{ … }`). When a language's file is missing, the whole table is the fallback. Switching language fetches the new language's file once.

### Words in a TypeScript module

A product can ship its words as a module of the same shape and hand them over at startup. Tables may be `Partial`:

```typescript
import { loadTranslations } from "@0001-labs/design-system-1";
import { translations } from "./i18n/translations";

loadTranslations(translations); // { en: {…}, da: {…} }
loadTranslations("da", { "settings.language": "Sprog" });
```

## The language an address names

A page at `/ja/…` speaks Japanese, whatever the reader chose before. Take the language from the address, and the stored choice is left as it is, so following a link to `/ja/…` never overwrites what a person chose for the rest of the product:

```javascript
configureI18n({ languages: ["en", "da", "ja"], languageFromAddress: true });
```

With `languageFromAddress`, the language at startup is the address's prefix (by `routing`); an address without one keeps the stored choice or the browser's. A person's choice through `setLanguage` (or the language cycle) is still stored; the product then goes to the address in that language with `withLanguagePrefix`. Set it on `window.DS_ONE_I18N` before the [theme head script](/1-root/theming-reference/#before-the-first-paint), and `lang` is right before the first paint too.

Calling `setLanguage(language)` with the address's language at startup instead stores it as the person's choice: pass `{ remember: false }` if a product does it that way.

The languages that get a prefix are the product's `languages`; the default language (`en`) has none. Change either through `configureI18n({ routing: { … } })` or `configureLanguageRouting`:

```javascript
configureI18n({
  languages: ["en", "da", "ja"],
  routing: { languages: ["da", "ja"], defaultLanguage: "en", prefixDefaultLanguage: false },
});
```

A prefix already there is replaced, never doubled, and a query and hash stay on the address. Product-specific rules (which pages never carry a language) stay in the product.

## Checking a language on a server

A server checks a language against the same codes the interface offers, but it does not import them from Design system 1: `i18n.ts` loads each language through a dynamic import, which a Convex schema may not contain, and the package keeps no `convex` dependency. Build the validator in the product from its own list of codes, in a file that imports only `convex/values`:

```typescript
import { v } from "convex/values";

export const languages = ["en", "da", "nb", "pt-BR"] as const;
export const languageValidator = v.union(...languages.map(code => v.literal(code)));
```

A product that offers every language of the list writes all of its codes there.
## Options

| Option | Default | What it does |
| --- | --- | --- |
| `languages` | the languages in the loaded words | The languages the product speaks: offered by the picker, the browser's language lands on one, they get an address prefix |
| `sharedWords` | `false` | Load the shared interface words beneath the product's |
| `languageFile` | none | A file per language: a pattern with `{language}`, or a function |
| `translationsFile` | `./translations.json` | The whole table |
| `storageKey` | `language` | Where the choice is remembered |
| `routing` | the product's languages, no default prefix | Which languages get an address prefix |
| `languageFromAddress` | `false` | Start in the language the address's prefix names, without storing it |
| `langTarget` | the document's root | The element that carries `lang`, or `false` for none |
| `reportMissingKeys` | `false` | Report keys with no text on the console, each once (also `window.DS_ONE_I18N_DEBUG = true`) |

Call `configureI18n` straight after importing the module, or set `window.DS_ONE_I18N` before it loads.
