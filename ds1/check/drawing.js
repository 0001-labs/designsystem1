const placed = /(?<=^|[;{\s"'`])(?:(?:min-|max-)?(?:width|height|inline-size|block-size)|(?:margin|padding|inset)(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?|(?:row-|column-)?gap|top|right|bottom|left|flex-basis)\s*:\s*([^;{}"`]+)/gm;
const moving = /(?<![\w-])(?:transition|animation)(?:-duration|-timing-function)?\s*:\s*([^;{}"`]+)/g;
const scripted = /\.animate\([\s\S]{0,400}?\bduration\s*:\s*([1-9][\d.]*)/g;
const shared = /var\(\s*--ds-(?:time|curve)-[\w-]+\s*(?:,(?:[^()]|\([^()]*\))*)?\)/g;
const parts = value => value.split(/,(?![^(]*\))/);

const sixteen = new Set([0, 1, 3, 4, 16, 19, 79]);

export const onGrid = px => sixteen.has(Math.abs(px)) || px % 10 === 0;

export const sizesOffGrid = css => [...css.matchAll(placed)]
  .flatMap(([, value]) => [...value.matchAll(/(?<![\w.#-])-?(?:\d*\.)?\d+(?=px\b)/g)].map(Number))
  .filter(px => !onGrid(px));

const ownTime = part => /(?<![\w.-])(?:\d*\.)?\d+m?s\b/.test(part.replace(/(?<![\w.-])0?\.?0+m?s\b/g, ''));
const ownCurve = part => /cubic-bezier\(|(?<![\w-])ease-in(?!-)/.test(part);

export const ownMotion = source => [
  ...[...source.matchAll(moving)].flatMap(([, value]) => parts(value.replace(shared, '')))
    .filter(part => !/\binfinite\b/.test(part) && (ownTime(part) || ownCurve(part))),
  ...[...source.matchAll(scripted)].map(([call]) => call),
].map(found => found.trim());
