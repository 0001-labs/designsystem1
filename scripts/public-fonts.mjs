export const studioFont = /(?:^|[/\\])GT-(?:America|Canon)[^/\\]*\.(?:woff2?|ttf|otf)$/i;

export const publicFontSheet = sheet => sheet
  .replace(/@font-face\s*\{[^}]*url\("\.\/fonts\/GT-(?:America|Canon)[^"]+"\)[^}]*\}\s*/g, '')
  .replace(/("GT-(?:America|Canon)[^"]*")(?=\s*;)/g, '$1, system-ui');

export const arrowFile = ', url("./fonts/Inter-Arrows.woff2?no-inline") format("woff2")';
export const portableArrows = sheet => sheet.replace(arrowFile, '');
