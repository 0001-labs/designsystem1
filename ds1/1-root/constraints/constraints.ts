import { measures } from '../measures';
import { inspectTagLabels } from './tag-label';
import { inspectSharedLines, sharedRows } from './shared-line';
import { inspectStepLabels, stepRows } from './progress-steps';
import { faultLineAreas, faultLineGrids, faultLineColumns, inspectFaultLines } from './fault-lines';
import { labelledButtons, inspectButtonLabels } from './button-label';
import { inspectTextContrast, measureTextContrast, textSamples } from './text-contrast';
import { lightFace, lightWeight, weightMessage } from './weight.js';
import { inspectWordWrap, textRuns } from './word-wrap';
import { PHONE_WIDTH, READABLE_SCALE, WIDEST_IMAGE_RATIO, WIDEST_WINDOW_RATIO, windowRatioFloor } from './window-shape';
import { inspectShowcases, showcases } from './showcase';
import { INLINE_LINKS, inspectFieldFocus, inspectLinkFocus } from './field-focus';
import { animatedRules, inspectMotion, inspectTiming } from './motion';
import { arrowTexts, inspectArrowFaces } from './arrow-face';
import { numberLabels, inspectDecorativeNumbers } from './decorative-numbers';

export type Finding = { element: Element; message: string; review?: boolean };

export type Constraint = {
  code: string;
  rule: string;
  why?: string;
  components: string[];
  inspect: (root: ParentNode) => Finding[];
  measures: [one: string, many: string];
  count: (root: ParentNode) => number;
};

function isAvatarInitial(element: Element): boolean {
  for (let parent: Element | null = element; parent; parent = parent.assignedSlot ?? parent.parentElement ?? (parent.getRootNode() as ShadowRoot).host ?? null) {
    if (parent.matches('ds-avatar, .ds-avatar')) return true;
  }
  return false;
}

const near = (a: number, b: number) => Math.abs(a - b) <= 1;
const px = (n: number) => `${Math.round(n)}px`;
const styleOf = (element: Element) => (element.ownerDocument.defaultView ?? window).getComputedStyle(element);

function textWeights(root: ParentNode) {
  const samples: { element: Element; light: boolean }[] = [];
  for (const sample of textSamples(root, styleOf, false)) {
    if (!sample) continue;
    const { element, paintElement = element, pseudo } = sample;
    const style = paintElement.ownerDocument.defaultView!.getComputedStyle(paintElement, pseudo);
    samples.push({ element, light: lightWeight(style.fontWeight, style.fontVariationSettings) || lightFace(style.fontFamily) });
  }
  return samples;
}

function windows(root: ParentNode) {
  return Array.from(root.querySelectorAll<HTMLElement>('ds-window:not([frameless], [phone]), ds-app-chrome:is([kind=macos], [kind=macos-compact], [kind=safari], [kind=chrome], [kind=edge], [kind=figma], [kind=codex], [kind=claude])')).flatMap(element => {
    const frame = element.localName === 'ds-window' ? element : element.parentElement;
    if (frame !== element && frame?.childElementCount === 1) return [];
    const fitted = frame?.hasAttribute('data-fitted') && frame.shadowRoot?.querySelector('[part=frame]');
    const box = (fitted || frame)?.getBoundingClientRect();
    return frame && box?.width && box.height ? [{ frame, box }] : [];
  });
}

const pageWidth = (root: ParentNode) => {
  const page = (root as Node).ownerDocument ?? (root as Document);
  return page.documentElement.clientWidth || page.defaultView?.innerWidth || 0;
};

function phoneFrames(root: ParentNode) {
  const page = pageWidth(root);
  if (!page || page > PHONE_WIDTH) return [];
  return Array.from(root.querySelectorAll<HTMLElement>('ds-window:not([frameless]), ds-device-bezel:not([frameless])')).flatMap(frame => {
    const box = frame.getBoundingClientRect();
    return box.width && box.height ? [{ frame, box, page }] : [];
  });
}

const drawnScale = (frame: Element) => {
  const app = Array.from(frame.children).find((child): child is HTMLElement => !child.slot && (child as HTMLElement).offsetWidth > 0);
  return app ? app.getBoundingClientRect().width / app.offsetWidth : 1;
};

function framedPictures(root: ParentNode) {
  return Array.from(root.querySelectorAll<HTMLElement>('img[style*="aspect-ratio"]')).flatMap(element => {
    const box = element.getBoundingClientRect();
    return box.width && box.height ? [{ element, box }] : [];
  });
}

function cards(root: ParentNode) {
  return Array.from(root.querySelectorAll<HTMLElement>('ds-card, .ds-card')).flatMap(card => {
    const slotted = card.localName === 'ds-card'
      ? card.querySelector<HTMLElement>(':scope > [slot="media"]')
      : card.querySelector<HTMLElement>(':scope > .ds-card__media > *');
    const picture = slotted?.localName === 'picture' ? slotted.querySelector('img') ?? slotted : slotted;
    if (!picture) return [];
    const box = card.getBoundingClientRect();
    const face = picture.getBoundingClientRect();
    if (!box.height || !face.height) return [];
    return [{ card, picture, box, face }];
  });
}

function drawnParent(element: Element): Element | null {
  if (element.assignedSlot) return element.assignedSlot;
  const parent = element.parentNode;
  if (parent && parent.nodeType === Node.DOCUMENT_FRAGMENT_NODE && 'host' in parent) return (parent as ShadowRoot).host;
  return element.parentElement;
}

function contained(element: Element) {
  for (let box = drawnParent(element); box && box !== element.ownerDocument.documentElement; box = drawnParent(box)) {
    const style = styleOf(box);
    if (/hidden|clip|auto|scroll/.test(style.overflowX) || style.position === 'fixed') return true;
  }
  return false;
}

function drawn(root: ParentNode) {
  return Array.from(root.querySelectorAll('body *')).filter(element => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0;
  });
}

const SIDEWAYS_BY_DESIGN = '.ds-carousel__track, .ds-carousel, ds-carousel, .ds-table-scroll, .ds-table, ds-table, table, pre, [data-ds-sideways]';

function sidewaysScrollers(root: ParentNode) {
  return Array.from(root.querySelectorAll<HTMLElement>('body *')).filter(element =>
    element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1 && /auto|scroll/.test(styleOf(element).overflowX));
}

function rows(found: ReturnType<typeof cards>) {
  const groups: (typeof found)[] = [];
  for (const entry of found) {
    const row = groups.find(([first]) => first!.card.parentElement === entry.card.parentElement
      && near(first!.box.top, entry.box.top) && near(first!.box.height, entry.box.height));
    if (row) row.push(entry); else groups.push([entry]);
  }
  return groups.filter(row => row.length > 1);
}

function tableType(root: ParentNode) {
  return Array.from(root.querySelectorAll<HTMLElement>('table, [role="table"], [data-ds-table]')).flatMap(table => {
    const expected = parseFloat(styleOf(table).fontSize);
    const findings: Finding[] = [];
    const visit = (parent: Element | ShadowRoot) => {
      for (const element of Array.from(parent.children) as HTMLElement[]) {
        if (element.matches('svg, ds-icon, [aria-hidden="true"]')) continue;
        if (element.getBoundingClientRect().width && Array.from(element.childNodes).some(node => node.nodeType === 3 && node.textContent?.trim())) {
          const size = parseFloat(styleOf(element).fontSize);
          if (Math.abs(size - expected) > 0.1) findings.push({element, message: `Table text must use the same ${expected}px size; found ${size}px.`});
        }
        visit(element);
        if (element.shadowRoot) visit(element.shadowRoot);
      }
    };
    visit(table);
    return findings;
  });
}

function designPage(root: ParentNode) {
  const page = root.querySelector<HTMLElement>('html');
  if (page && page.ownerDocument.readyState !== 'complete') return null;
  return page && (page.matches('[data-design-system="1"], [data-desktop-aligned]') || page.querySelector('ds-app, ds-view, ds-page') || styleOf(page).getPropertyValue('--ds-grid-unit')) ? page : null;
}

const hoverMenus = 'ds-menu[hover], ds-menu[trigger-mode="submenu"], ds-app-switch, nav [aria-controls][aria-expanded]';

export const constraints: Constraint[] = [
  {
    code: 'menu.fresh-hover',
    rule: 'A menu that appears beneath a stationary pointer stays closed until the pointer leaves and enters again. Click, tap and keyboard actions still work immediately.',
    why: 'Returning through a page title can put a dropdown directly under the pointer.',
    components: ['ds-menu', 'ds-app-switch'],
    measures: ['menu', 'menus'],
    count: root => root.querySelectorAll(hoverMenus).length,
    inspect: root => Array.from(root.querySelectorAll(hoverMenus), element => ({
      element, review: true,
      message: 'Return through a header above this trigger without moving the pointer. Check that the menu stays closed, then opens on a fresh entry or an intentional press.',
    })),
  },
  {
    code: 'page.scaled-grid',
    rule: 'Every page has the five-G grid shortcut. Desktop pages fit whole squares across the window.',
    components: ['ds-view', 'ds-page', 'ds-app'],
    measures: ['page', 'pages'],
    count: root => Number(Boolean(designPage(root))),
    inspect(root) {
      const element = designPage(root);
      if (!element) return [];
      const findings: Finding[] = [];
      if (!element.hasAttribute('data-ds-grid-ready')) {
        findings.push({ element, message: 'Load the Design system 1 page module to enable the five-G grid shortcut.' });
      }
      if (element.hasAttribute('data-mobile') || element.hasAttribute('data-ds-scaling-managed')) return findings;
      const style = styleOf(element);
      const columns = Number(style.getPropertyValue('--ds-grid-columns'));
      const unit = measures.square * Number(style.getPropertyValue('--ds-sf'));
      if (!element.hasAttribute('data-desktop-aligned') || !Number.isInteger(columns) || columns < 1 || !near(columns * unit, element.clientWidth)) {
        findings.push({ element, message: 'Let Design system 1 set the page scale, so the window is a whole number of squares wide.' });
      }
      return findings;
    },
  },
  {
    code: 'overlay.escape-close',
    rule: 'Escape always closes the top sheet, including while typing or with focus outside it; editors, disabled Escape options and close vetoes cannot block it, and unsent drafts are preserved.',
    components: ['ds-overlay'],
    measures: ['sheet', 'sheets'],
    count: root => root.querySelectorAll('ds-overlay[type="sheet"], dialog.ds-overlay--sheet').length,
    inspect: root => Array.from(root.querySelectorAll('ds-overlay[type="sheet"], dialog.ds-overlay--sheet')).map(element => ({ element, review: true, message: 'Open the sheet, focus its editor and press Escape: only the top sheet must close, preserving its draft. Keyboard dismissal cannot be measured without interacting.' })),
  },
  {
    code: 'table.uniform-text',
    rule: 'All table text uses the same default text size, including headers, names, tags, numbers, dates and times.',
    components: ['ds-table', 'ds-sheet'],
    measures: ['table', 'tables'],
    count: root => root.querySelectorAll('table, [role="table"], [data-ds-table]').length,
    inspect: tableType,
  },
  {
    code: 'row.shared-line',
    rule: "Words and controls in one row share a middle line. A control stays inside its table cell, and a row's fill leaves four pixels beside its words.",
    why: 'Rows, cells and controls stand on the same sixteen pixels of their square. A 20px line height in a cell, or a button at the foot of a tall title, puts them on different lines.',
    components: ['ds-row', 'ds-table', 'ds-switch'],
    measures: ['row', 'rows'],
    count: root => sharedRows(root).length,
    inspect: inspectSharedLines,
  },
  {
    code: 'page.fault-lines',
    rule: 'Layout areas meet the scaled grid on all four edges. Related grids share track edges and gaps. Headings, text and text tabs in a column share their leading text edge.',
    why: 'Two columns can line up with each other while both miss the page grid. Check their positions at each viewport width.',
    components: ['ds-view', 'ds-page'],
    measures: ['alignment group', 'alignment groups'], count: root => faultLineAreas(root).length + faultLineGrids(root).length + faultLineColumns(root).length, inspect: inspectFaultLines,
  },
  {
    code: 'select.hug',
    rule: 'Select and date-picker triggers use hug sizing, never fill sizing or growing to occupy the available row.',
    components: ['ds-select', 'ds-calendar'],
    measures: ['select', 'selects'],
    count: root => root.querySelectorAll('ds-select[data-field]:not([data-listbox]), ds-calendar[picker]').length,
    inspect: root => Array.from(root.querySelectorAll<HTMLElement>('ds-select[data-field]:not([data-listbox]), ds-calendar[picker]')).flatMap(element => {
      const control = element.querySelector('select') ?? element.shadowRoot?.querySelector('.trigger');
      if (!control || !element.getBoundingClientRect().width) return [];
      const fills = Number(styleOf(element).flexGrow) > 0 || element.getBoundingClientRect().width > control.getBoundingClientRect().width + 1;
      return fills ? [{ element, message: 'Use hug sizing; the select must not fill its row.' }] : [];
    }),
  },

  {
    code: 'select.arrow-room',
    rule: "A select's chosen words never run under its arrow: the arrow stays inside the room the field keeps for it, at every control height.",
    why: 'A library may make controls taller; the arrow is an icon and keeps its size, so the words beside it stay whole.',
    components: ['ds-select'],
    measures: ['select', 'selects'],
    count: root => root.querySelectorAll('ds-select[data-field]:not([data-listbox])').length,
    inspect: root => Array.from(root.querySelectorAll<HTMLElement>('ds-select[data-field]:not([data-listbox])')).flatMap(element => {
      const select = element.querySelector<HTMLElement>('select');
      const arrow = element.shadowRoot?.querySelector<HTMLElement>('.arrow:not([hidden])');
      if (!select || !arrow) return [];
      const field = select.getBoundingClientRect(), mark = arrow.getBoundingClientRect();
      if (!field.width || !mark.width) return [];
      const wordsEnd = field.right - (Number.parseFloat(styleOf(select).paddingRight) || 0);
      return mark.left < wordsEnd - 0.5
        ? [{ element, message: `The arrow starts ${px(wordsEnd - mark.left)} inside the chosen words; keep it in the field's own room.` }]
        : [];
    }),
  },

  {
    code: 'message.mark-room',
    rule: "A message's mark stands clear of its words at every control height: the mark's column is as wide as the mark and the gap after it.",
    why: 'The mark is one control high, and a library may make controls taller than a square.',
    components: ['ds-message'],
    measures: ['message', 'messages'],
    count: root => root.querySelectorAll('ds-message').length,
    inspect: root => Array.from(root.querySelectorAll<HTMLElement>('ds-message')).flatMap(element => {
      const mark = element.shadowRoot?.querySelector<HTMLElement>('.ds-notice__mark');
      const words = Array.from(element.shadowRoot?.querySelectorAll<HTMLElement>('.ds-notice__title, .ds-notice__text') ?? []).find(part => part.getBoundingClientRect().width > 0);
      if (!mark || !words || !mark.getBoundingClientRect().width) return [];
      const end = mark.getBoundingClientRect().right, start = words.getBoundingClientRect().left;
      return end > start + 0.5 ? [{ element, message: `The mark reaches ${px(end - start)} into the words; widen its column to the mark.` }] : [];
    }),
  },

  {
    code: 'button.visible-label',
    rule: 'Button labels stay fully visible, never faded, gradient-masked or truncated; round the required width up to whole grid squares.',
    why: 'The action must remain readable; a chosen width cannot cut off its label.',
    components: ['ds-button'],
    measures: ['button', 'buttons'], count: root => labelledButtons(root).length, inspect: inspectButtonLabels,
  },
  {
    code: 'link.inline-focus',
    rule: 'Keyboard focus on a link or wordmark adds a visible line in the existing foreground colour. Keep the ink unchanged and leave forced colours to the system.',
    components: ['ds-header', 'ds-footer', 'ds-app'],
    measures: ['link', 'links'],
    count: root => root.querySelectorAll(INLINE_LINKS).length,
    inspect: inspectLinkFocus,
  },
  {
    code: 'field.focus-line',
    rule: "A focused field shows focus on its own line, never with a box: no outline, ring or glow around a text field, select or number.",
    why: "A flat field's hairline and a select's frame turn full ink; a filled field gains one ink line along its foot. Checkboxes, radios, switches and buttons keep their focus rings.",
    components: ['ds-input', 'ds-select', 'ds-number'],
    measures: ['stylesheet rule', 'stylesheet rules'],
    count: root => root.querySelectorAll('ds-input, ds-select, ds-number, input, textarea, select').length,
    inspect: inspectFieldFocus,
  },
  {
    code: 'motion.transform-opacity',
    rule: 'Motion moves things with transform and fades them with opacity, never by animating size, position, colour or layout.',
    why: 'Only transform and opacity animate without redrawing or reflowing the page, so motion stays smooth on every device; display and visibility may switch as an exit ends.',
    components: ['ds-view', 'ds-page'],
    measures: ['animated rule', 'animated rules'],
    count: animatedRules,
    inspect: inspectMotion,
  },
  {
    code: 'motion.shared-timing',
    rule: 'Transitions end within 400ms, never start slowly with ease-in, and nothing grows from a scale of zero.',
    why: 'Take the time and curve from `--ds-time-*` and `--ds-curve-*`. They keep feedback quick and drop movement to nothing when a person asks for less motion.',
    components: ['ds-view', 'ds-page'],
    measures: ['animated rule', 'animated rules'],
    count: animatedRules,
    inspect: inspectTiming,
  },
  {
    code: 'tag.visible-label',
    rule: 'Tags always show their complete label, never clipping, truncating or fading it; the surrounding layout gives the tag room or reflows.',
    components: ['ds-tag'],
    measures: ['tag', 'tags'],
    count: root => root.querySelectorAll('ds-tag').length,
    inspect: inspectTagLabels,
  },
  {
    code: 'progress.whole-steps',
    rule: "A step's words stay whole: the steps wrap to a new line before a label is cut, and only one label wider than the whole row may fade at its end.",
    why: "A step is as wide as its mark, its words and the line to the next step in every browser; the line is a square wide on its own, never only a flex basis, which some browsers leave out of the step's width.",
    components: ['ds-progress'],
    measures: ['row of steps', 'rows of steps'],
    count: root => stepRows(root).length,
    inspect: inspectStepLabels,
  },
  {
    code: 'text.whole-words',
    rule: 'Every word stays whole on its line. Text wraps between words, never inside one; only code and web addresses may break anywhere.',
    why: 'A word cut in two is hard to read. Give the text more room or a smaller size; never use overflow-wrap: anywhere or break-word, word-break: break-all, or automatic hyphenation on text.',
    components: ['ds-text', 'ds-table'],
    measures: ['block of text', 'blocks of text'],
    count: root => textRuns(root).length,
    inspect: inspectWordWrap,
  },
  {
    code: 'text.minimum-weight',
    rule: weightMessage,
    why: 'Light strokes make headings, labels and body text harder to read, even at large sizes.',
    components: ['ds-text', 'ds-button', 'ds-input'],
    measures: ['text sample', 'text samples'],
    count: root => textWeights(root).length,
    inspect: root => textWeights(root).filter(sample => sample.light).map(({ element }) => ({ element, message: weightMessage })),
  },
  {
    code: 'text.decorative-numbering',
    rule: 'Keep decorative sequence numbers off headings, labels, cards, slides and artwork.',
    why: 'A title identifies the content. Keep numbers that carry information, such as dates, amounts and identifiers.',
    components: ['ds-text', 'ds-card'],
    measures: ['label', 'labels'],
    count: root => numberLabels(root).length,
    inspect: inspectDecorativeNumbers,
  },
  {
    code: 'text.arrow-face',
    rule: 'Arrows such as → ← ↑ ↓ are drawn in Inter in every design, never in the condensed, serif or mono face around them: every font stack starts with "Inter Arrows".',
    why: 'The text faces draw their own arrows at other weights, widths and heights, so the same arrow would change with each design. Inter Arrows covers only the arrow blocks, so it leaves every other letter to the face after it. Generated content and field values count too.',
    components: ['ds-text'],
    measures: ['piece of text with an arrow', 'pieces of text with arrows'],
    count: root => arrowTexts(root).length,
    inspect: inspectArrowFaces,
  },
  {
    code: 'color.text-contrast',
    rule: 'Visible text, including muted labels, placeholders and avatar initials, has at least 4.5:1 contrast against the background it is drawn on.',
    why: 'Measure resolved colours through slots and open shadow roots, including transparency and opacity; image backgrounds and effects that cannot be measured need a visual review. In products, contrast-watch.ts measures the theme in use after load and reports each failure as `contrast.<theme>.<component>`.',
    components: ['ds-color', 'ds-text', 'ds-avatar'],
    measures: ['text sample', 'text samples'],
    count: root => measureTextContrast(root).length,
    inspect: inspectTextContrast,
  },
  {
    code: 'avatar.initial-contrast',
    rule: 'Avatar initials have at least 4.5:1 contrast against their rendered fill, including after a theme or identity colour changes.',
    why: 'Check each initial inside the avatar’s shadow root and in overlapping groups; decorative initials still need to be readable. Explicit ink overrides must pass too.',
    components: ['ds-avatar'],
    measures: ['avatar initial', 'avatar initials'],
    count: root => measureTextContrast(root).filter(result => isAvatarInitial(result.element)).length,
    inspect: root => inspectTextContrast(root).filter(finding => isAvatarInitial(finding.element)),
  },
  {
    code: 'card.media-level',
    rule: "A card's picture stands on the card's foot, a square below the words at least, so the pictures of cards side by side stand on one level whatever the words above them.",
    why: 'The room a taller card leaves goes above its picture, never below it, so pictures of one height side by side start on one line too. Pictures of different heights side by side take one room (`media-height`, `--ds-card-media-height`) and start on one line, the foot cutting the taller.',
    components: ['ds-card'],
    measures: ['card with a media picture', 'cards with a media picture'],
    count: root => cards(root).length,
    inspect(root) {
      const found = cards(root);
      const findings: Finding[] = [];
      for (const { picture, box, face } of found) {
        if (face.bottom < box.bottom - 1) findings.push({ element: picture, message: `The picture stands ${px(box.bottom - face.bottom)} above the card's foot.` });
      }
      for (const [first, ...rest] of rows(found)) {
        for (const { picture, face } of rest) {
          if (near(face.height, first!.face.height) && !near(face.top, first!.face.top)) findings.push({ element: picture, message: `The picture starts ${px(Math.abs(face.top - first!.face.top))} ${face.top > first!.face.top ? 'lower' : 'higher'} than the one in the first card beside it.` });
        }
      }
      return findings;
    },
  },
  {
    code: 'card.media-corners',
    rule: "A picture is never rounded where it meets the card's edge: the card cuts it square there, and only a corner standing free inside the card, towards the words, keeps a picture's corner.",
    components: ['ds-card'],
    measures: ['card with a media picture', 'cards with a media picture'],
    count: root => cards(root).length,
    inspect(root) {
      return cards(root).flatMap(({ picture, box, face }) => {
        const top = face.top <= box.top + 1;
        const bottom = face.bottom >= box.bottom - 1;
        const start = face.left <= box.left + 1;
        const end = face.right >= box.right - 1;
        const style = styleOf(picture);
        const corners: [string, string, boolean][] = [
          ['top left', style.borderTopLeftRadius, top || start],
          ['top right', style.borderTopRightRadius, top || end],
          ['bottom right', style.borderBottomRightRadius, bottom || end],
          ['bottom left', style.borderBottomLeftRadius, bottom || start],
        ];
        const rounded = corners.filter(([, radius, meets]) => meets && parseFloat(radius) > 0).map(([name]) => name);
        return rounded.length ? [{ element: picture, message: `The picture's ${rounded.join(' and ')} ${rounded.length > 1 ? 'corners are' : 'corner is'} rounded where it meets the card.` }] : [];
      });
    },
  },
  {
    code: 'page.window-width',
    rule: 'A page is never wider than its window: nothing reaches past either edge unless something it stands in cuts it off or scrolls it, so a phone never zooms the page out or slides it sideways.',
    why: 'One piece that reaches past the edge can make a phone shrink the whole page. Check narrow and wide windows, including the widths where the layout changes.',
    components: ['ds-view', 'ds-page'],
    measures: ['piece', 'pieces'],
    count: root => drawn(root).length,
    inspect(root) {
      const page = (root as Node).ownerDocument ?? (root as Document);
      const width = page.documentElement.clientWidth || page.defaultView?.innerWidth || 0;
      if (!width) return [];
      const offset = page.defaultView?.scrollX ?? 0;
      const past = (box: DOMRect) => {
        if (!box.width || !box.height) return 0;
        return Math.max(box.right + offset - width, -box.left - offset, 0);
      };
      const findings: Finding[] = [];
      for (const element of root.querySelectorAll('body *')) {
        const box = element.getBoundingClientRect();
        const reach = past(box);
        if (reach <= 1 || styleOf(element).position === 'fixed' || contained(element)) continue;
        if (element.parentElement && past(element.parentElement.getBoundingClientRect()) > 1) continue;
        const side = box.right + offset - width >= -box.left - offset ? 'right' : 'left';
        findings.push({ element, message: `It reaches ${px(reach)} past the window's ${side} edge, in a window ${px(width)} wide.` });
      }
      if (root === page && !findings.length && page.documentElement.scrollWidth > width + 1) {
        findings.push({ element: page.documentElement, message: `The page is ${px(page.documentElement.scrollWidth)} wide in a window ${px(width)} wide.` });
      }
      return findings;
    },
  },
  {
    code: 'showcase.real-app',
    rule: 'Show the actual app. Use its own views, controls and interactions on sample records. Never invent UI for a showcase.',
    why: 'People expect to find what they saw in the demo. Only the records and the surroundings belong to the presentation.',
    components: ['ds-window', 'ds-device-bezel', 'ds-app-chrome'],
    measures: ['app showcase', 'app showcases'],
    count: root => showcases(root).length,
    inspect: inspectShowcases,
  },
  {
    code: 'window.shape',
    rule: 'Desktop windows start at 4:3 and stay between square and 16:10. On phones they can stand as tall as 4:5.',
    why: 'Leave room below the toolbar for the work and its controls. Let longer content scroll inside the window.',
    components: ['ds-window'],
    measures: ['window', 'windows'],
    count: root => windows(root).length,
    inspect(root) {
      const page = (root as Node).ownerDocument ?? (root as Document);
      const width = page.documentElement.clientWidth || page.defaultView?.innerWidth || 0;
      if (!width) return [];
      return windows(root).flatMap(({ frame, box }) => {
        const shallow = box.height + 1 < box.width / WIDEST_WINDOW_RATIO;
        if (!shallow && box.height <= box.width / windowRatioFloor(width) + 1) return [];
        return [{
          element: frame,
          message: `The window is ${px(box.width)} by ${px(box.height)}, too ${shallow ? 'shallow' : 'tall'} for a page ${px(width)} wide.`,
        }];
      });
    },
  },
  {
    code: 'window.phone-whole',
    rule: 'On a phone a window or device stands whole on the page, as wide as the words beside it. In a carousel every card fits the screen.',
    why: 'A window cut off at the edge hides its controls, and a clipped page gives no way to reach them.',
    components: ['ds-window', 'ds-device-bezel'],
    measures: ['window on a phone', 'windows on a phone'],
    count: root => phoneFrames(root).length,
    inspect(root) {
      return phoneFrames(root).flatMap(({ frame, box, page }) => {
        if (frame.closest('ds-carousel, .ds-carousel')) {
          return box.width > page + 1 ? [{ element: frame, message: `It is ${px(box.width)} wide in a carousel on a page ${px(page)} wide, so it never shows whole.` }] : [];
        }
        const cut = Math.max(box.right - page, -box.left);
        return cut > 1 ? [{ element: frame, message: `${px(cut)} of it is cut off at the edge of a page ${px(page)} wide. Let its stage take the column’s width.` }] : [];
      });
    },
  },
  {
    code: 'device.still-screen',
    rule: 'The app in a drawn device never slides out of its screen. The boxes around it cut off with clip, which nothing can scroll.',
    why: 'A box with overflow hidden still scrolls when the focus moves inside it. Safari then pushes the app sideways and nothing brings it back.',
    components: ['ds-device-bezel'],
    measures: ['drawn device', 'drawn devices'],
    count: root => root.querySelectorAll('ds-device-bezel').length,
    inspect(root) {
      return Array.from(root.querySelectorAll<HTMLElement>('ds-device-bezel')).filter(frame =>
        Array.from(frame.shadowRoot?.querySelectorAll('.screen, .content') ?? []).some(box => !/^(?:clip|visible)$/.test(styleOf(box).overflowX))).map(element => ({
        element, message: 'A box around the app can scroll, so the app can slide out of the screen. Give it overflow clip.',
      }));
    },
  },
  {
    code: 'window.phone-size',
    rule: 'On a phone an app in a window is laid out for the phone and drawn at 60% of its real size or more. Never shrink a desktop page to fit.',
    why: 'At a quarter of its size, 14px words are under 4px tall. Show the phone layout of the same screen.',
    components: ['ds-window', 'ds-device-bezel'],
    measures: ['app on a phone', 'apps on a phone'],
    count: root => phoneFrames(root).length,
    inspect(root) {
      return phoneFrames(root).flatMap(({ frame }) => {
        const scale = drawnScale(frame);
        return scale + 0.01 < READABLE_SCALE ? [{ element: frame, message: `The app is drawn at ${Math.round(scale * 100)}% of its size. Give the frame the column’s width, or show the app’s phone layout.` }] : [];
      });
    },
  },
  {
    code: 'showcase.playback',
    rule: 'An animated demo plays only while it is in view, has a pause button, and rests on its finished state when motion is reduced.',
    why: 'Movement beside words makes them hard to read, and a scene nobody sees still uses the battery.',
    components: ['ds-window', 'ds-device-bezel'],
    measures: ['animated demo', 'animated demos'],
    count: root => root.querySelectorAll('[data-ds-scene]').length,
    inspect(root) {
      return Array.from(root.querySelectorAll<HTMLElement>('[data-ds-scene="playing"]')).filter(stage =>
        !Array.from(stage.querySelectorAll<HTMLElement>('[data-ds-playback]')).some(control => control.getClientRects().length)).map(element => ({
        element, message: 'Keep the scene’s pause button visible inside its stage.',
      }));
    },
  },
  {
    code: 'image.shape',
    rule: 'A framed picture is at most 16:9 wide. Unframed pictures keep their natural proportions.',
    why: 'A shallow crop can lose the subject. Leave a panorama at its natural size to show the whole scene.',
    components: ['img'],
    measures: ['framed picture', 'framed pictures'],
    count: root => framedPictures(root).length,
    inspect(root) {
      return framedPictures(root).filter(({ box }) => box.height + 1 < box.width / WIDEST_IMAGE_RATIO).map(({ element, box }) => ({
        element,
        message: `The picture is ${px(box.width)} by ${px(box.height)}. Give the frame at least ${px(box.width / WIDEST_IMAGE_RATIO)} of height.`,
      }));
    },
  },
  {
    code: 'carousel.sideways-scroll',
    rule: 'Only a carousel scrolls pieces sideways: pieces wider than their column stand in a carousel strip or stack, and nothing else scrolls sideways but a table, a block of code, or a timeline or matrix in its own frame marked data-ds-sideways that keeps the sideways scroll to itself.',
    why: 'A box given overflow auto to keep a page in its window hides what is past its edge with nothing to say it is there, no snap and no controls, and a phone slides it where a finger meant to scroll down; make it a ds-carousel strip (slide-width="auto") or stack it.',
    components: ['ds-carousel'],
    measures: ['box that scrolls sideways', 'boxes that scroll sideways'],
    count: root => sidewaysScrollers(root).length,
    inspect(root) {
      return sidewaysScrollers(root).flatMap(element => {
        if (element.matches('[data-ds-sideways]')) {
          return /contain|none/.test(styleOf(element).overscrollBehaviorX) ? [] : [{
            element,
            message: 'It scrolls sideways by design; give it overscroll-behavior-x: contain so the sideways scroll stops at its edge and never moves the page.',
          }];
        }
        return element.closest(SIDEWAYS_BY_DESIGN) ? [] : [{
          element,
          message: `It holds ${px(element.scrollWidth)} of pieces in ${px(element.clientWidth)} and scrolls them sideways; only a carousel does that.`,
        }];
      });
    },
  },
];

export function inspectConstraints(root: ParentNode = document): (Finding & { constraint: Constraint })[] {
  return constraints.flatMap(constraint => constraint.inspect(root).map(finding => ({ ...finding, constraint })));
}

export function measureConstraints(root: ParentNode = document): { constraint: Constraint; measured: number; findings: Finding[] }[] {
  return constraints.map(constraint => ({ constraint, measured: constraint.count(root), findings: constraint.inspect(root) }));
}

export const componentName = (tag: string) => {
  const name = tag.replace(/^ds-/, '').replace(/-/g, ' ');
  return name.charAt(0).toUpperCase() + name.slice(1);
};

export function byComponent(list: Constraint[] = constraints): [string, Constraint[]][] {
  const groups = new Map<string, Constraint[]>();
  for (const constraint of list) {
    const tag = constraint.components[0]!;
    groups.set(tag, [...(groups.get(tag) ?? []), constraint]);
  }
  return [...groups];
}
