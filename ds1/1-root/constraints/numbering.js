export const numberingMessage = 'Remove the decorative number. Use the label alone or leave the artwork unlabelled.';

const month = /^(?:jan(?:uary|uar)?|feb(?:ruary|ruar)?|mar(?:ch|ts)?|apr(?:il)?|ma[yj]|jun[ei]?|jul[yi]?|aug(?:ust)?|sep(?:t(?:ember)?)?|o[ck]t(?:ober)?|nov(?:ember)?|de[cz](?:ember)?)\b/i;
const unit = /^(?:cm|mm|km|m|kg|g|ml|l|px|pt|hours?|days?|min|ms|kr|dkk|usd|eur|jpy)\b/i;

export function numberedLabel(value, heading = false) {
  const text = value.normalize('NFKC').trim();
  if (/^0[1-9](?:\s*[\/·|]\s*0[1-9]|\s+0[1-9])+$/.test(text)) return true;
  const match = /^(\d{1,2})(\s*[.):·|–—-]\s*|\s*)(.*)$/s.exec(text);
  if (!match) return false;
  const [, number, separator, rest] = match;
  const padded = /^0[1-9]$/.test(number);
  if (!padded && !(heading && /^[1-9]/.test(number) && /[.):·|–—]/.test(separator))) return false;
  if (!rest) return padded;
  return !!separator && /^\p{L}/u.test(rest) && !month.test(rest) && !unit.test(rest);
}

export function numberedContent(value, heading = false) {
  return /\bcounters?\([^)]*,\s*decimal-leading-zero\s*\)/i.test(value)
    || (heading && /^counter\(/i.test(value))
    || (/^["']/.test(value) && numberedLabel(value.slice(1, -1), heading));
}
