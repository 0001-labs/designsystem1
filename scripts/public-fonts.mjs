export const studioFont = /(?:^|[/\\])GT-(?:America|Canon)[^/\\]*\.(?:woff2?|ttf|otf)$/i;

export const publicFontSheet = sheet => sheet
  .replace(/@font-face\s*\{[^}]*url\("\.\.?\/fonts\/GT-(?:America|Canon)[^"]+"\)[^}]*\}\s*/g, '')
  .replace(/("GT-(?:America|Canon)[^"]*")/g, '$1, system-ui');
