type Application = { kit: { revision: string }; options: unknown } | { entry: string };
type FrameOptions = Application & { title: string; language?: string };

export function appFrame(source: FrameOptions, page: Document = document): HTMLIFrameElement {
  const frame = page.createElement('iframe');
  frame.title = source.title;
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.referrerPolicy = 'no-referrer';
  const lang = source.language || page.documentElement.lang || 'en';
  if (!/^[a-z0-9-]+$/i.test(lang)) throw new TypeError('Use a language tag.');
  const head = `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="connect-src 'none'; form-action 'none'; object-src 'none'; frame-src 'none'"><style>html,body{margin:0}</style>`;
  if ('entry' in source) {
    if (!/^\/(?!\/)[\w./-]+\.m?js$/.test(source.entry)) throw new TypeError('Use the local production script path.');
    frame.srcdoc = head + `<body><script src="${source.entry}"></script></body></html>`;
  } else {
    if (!/^[a-f0-9]{12}$/.test(source.kit.revision)) throw new TypeError('Use a published kit revision.');
    const root = '/kit/' + source.kit.revision;
    const options = JSON.stringify(source.options ?? {}).replaceAll('<', '\\u003c');
    frame.srcdoc = head + `<link rel="stylesheet" href="${root}/kit.css"><body><div id="root"></div>
      <script src="${root}/kit.js"></script>
      <script>(window.VisKit || window.FilmKit).mount(document.getElementById("root"), ${options})</script></body></html>`;
  }
  Object.defineProperty(frame, Symbol.for('ds1.viskit.document'), { value: frame.srcdoc });
  return frame;
}
