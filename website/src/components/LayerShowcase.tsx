/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import LargeDirectoryList from './LargeDirectoryList';
import { LAYERS } from '../../../shared/component-directory';

const files = assets(import.meta.url, { scoped: './LayerShowcase.scoped.css' });

export default async function LayerShowcase(ctx: Ctx<any>) {
  ctx.use(files);
  const { number } = ctx.props as { number: number };
  const layer = LAYERS.find(layer => layer.number === number)!;
  const accents: Record<string, string> = { yellow: 'yellow', 'light-green': 'apple-green', 'light-blue': 'zenith-blue', pink: 'pink' };
  const introductions = [
    'One foundation. Every detail.', 'Small pieces. Real possibilities.',
    'Pieces that work together.', 'Give everything its place.',
  ];
  const descriptions = [
    'Colour, type, language and scale give every interface a common starting point.',
    'Choose a control, show a value, communicate a state. Build with pieces that already belong together.',
    'Turn individual controls into navigation, collections and forms with a shared rhythm.',
    'Arrange navigation, content and tools into a complete screen, on the same twenty-pixel grid.',
  ];
  const cards = [
    [
      ['Colours', 'A palette for paper, ink and everything between.', '/colours/', 'palette'],
      ['Fonts', 'Type with a voice, on a shared baseline.', '/1-root/fonts/', 'type'],
      ['Theming', 'The same system, in light and dark.', '/1-root/theming/', 'theme'],
      ['Languages', 'Words that feel at home.', '/1-root/languages/', 'language'],
      ['Formatting', 'Dates, numbers and money, written clearly.', '/1-root/formatting/', 'format'],
      ['Scaling', 'One square. Every screen.', '/1-root/scaling/', 'grid'],
    ],
    [
      ['Button', 'Every action starts somewhere.', '/2-core/button/', 'buttons'],
      ['Chart', 'Give your numbers a shape.', '/2-core/chart/', 'chart'],
      ['Input', 'A clear place for the next thought.', '/2-core/input/', 'input'],
      ['Avatar', 'A little space for identity.', '/2-core/avatar/', 'avatar'],
      ['Message', 'Feedback, right when it matters.', '/2-core/message/', 'message'],
      ['Checkbox', 'A choice you can see.', '/2-core/checkbox/', 'choice'],
    ],
    [
      ['Select', 'Every menu a button opens, one square a choice.', '/3-unit/select/', 'select'],
      ['Context', 'The menu where the pointer is, a pixel between rows.', '/3-unit/context/', 'context'],
      ['Sidebar', 'Places to go, with room to grow.', '/3-unit/sidebar/', 'sidebar'],
      ['Calendar', 'Make room for what comes next.', '/3-unit/calendar/', 'calendar'],
      ['Form', 'Related choices, brought together.', '/extensions/applike/form/', 'form'],
      ['Table', 'Information that lines up.', '/3-unit/table/', 'table'],
      ['Accordion', 'More detail, when you need it.', '/3-unit/accordion/', 'accordion'],
      ['List', 'A rhythm for your collection.', '/3-unit/list/', 'list'],
    ],
    [
      ['Page', 'Navigation, work and context in one place.', '/4-page/page/', 'page'],
      ['Grid', 'A structure that everything shares.', '/extensions/applike/grid/', 'grid'],
      ['Panel', 'A home for supporting details.', '/extensions/applike/panel/', 'panel'],
      ['Container', 'Keep content comfortably in view.', '/extensions/applike/container/', 'container'],
    ],
  ][number - 1];
  return ctx.scope(files.cid, <><section class="showcase not-content" data-ds-not-prose data-layer={number} style={`--layer-accent: var(--ds-${accents[layer.color] ?? 'yellow'});`} aria-label={`${layer.name} showcase`}>{" "}<div class="intro">{" "}<div><h2>{introductions[number - 1]}</h2><p>{descriptions[number - 1]}</p></div>{" "}<div class="layer-art" aria-hidden="true"><i></i><i></i><i></i><i></i></div>{" "}</div>{" "}<ds-bento class="bento">{" "}{cards.map(([title, description, href, kind], index) => (
      <a class="tile" data-span={index === 0 || (number !== 4 && (index === 3 || index === 5 || index === 7)) ? '2' : undefined} href={href}>{" "}<div class={`preview preview-${kind}`} aria-hidden="true">{" "}{kind === 'palette' && <div class="swatches">{['yellow','orange','apple-green','sharp-blue','pink','black'].map(color => <i style={`background:var(--ds-${color})`}></i>)}</div>}{" "}{kind === 'type' && <div class="type-sample">Aa<span>abcdefg 012345</span></div>}{" "}{kind === 'theme' && <div class="theme-pair"><span>Aa</span><span>Aa</span></div>}{" "}{kind === 'language' && <div class="words"><span>Hello</span><span>こんにちは</span><span>Hej</span></div>}{" "}{kind === 'format' && <div class="values"><span>12,345.67</span><span>19 October</span><span>¥2,400</span></div>}{" "}{kind === 'grid' && <div class="square-grid"><i></i><i></i><i></i></div>}{" "}{kind === 'buttons' && <div class="button-samples"><span class="primary">Save changes</span><span>Cancel</span><span class="icon-button"><ds-icon type="plus"></ds-icon></span></div>}{" "}{kind === 'chart' && <div class="bars">{[2,3,2,4,3,5,6].map(height => <i style={`--bar:${height}`}></i>)}</div>}{" "}{kind === 'input' && <div class="mini-field"><span>Your name</span><b>Alex Morgan<i></i></b></div>}{" "}{kind === 'avatar' && <div class="avatars"><span>A</span><span>B</span><span>C</span></div>}{" "}{kind === 'message' && <div class="toast-sample"><ds-icon type="check"></ds-icon> Changes saved <span><ds-icon type="close"></ds-icon></span></div>}{" "}{kind === 'choice' && <div class="choices"><span><ds-icon type="check"></ds-icon></span><i></i><b></b></div>}{" "}{kind === 'select' && <div class="mini-select"><b>Paper <ds-icon type="down"></ds-icon></b><div><span>Natural</span><span class="chosen">Bright white <ds-icon type="check"></ds-icon></span><span>Recycled</span></div></div>}{" "}{kind === 'context' && <div class="mini-context"><span>Rename <ds-icon type="pen"></ds-icon></span><span>Duplicate <ds-icon type="duplicate"></ds-icon></span><span class="group">Move to <ds-icon type="right"></ds-icon></span><span class="danger">Delete <ds-icon type="delete"></ds-icon></span></div>}{" "}{kind === 'sidebar' && <div class="mini-sidebar"><b><ds-icon type="chevron-down"></ds-icon> Workspace <span><ds-icon type="plus"></ds-icon></span></b><span>Overview</span><span class="selected">Projects</span><span>Archive</span></div>}{" "}{kind === 'calendar' && <div class="mini-calendar"><b>October</b><div>{Array.from({ length: 28 }, (_, i) => <span class:list={{ selected: i === 18 }}>{i + 1}</span>)}</div></div>}{" "}{kind === 'form' && <div class="mini-form"><span>Name</span><i></i><span>Email</span><i></i><b>Continue</b></div>}{" "}{kind === 'table' && <div class="mini-table">{['Name|Status','Draft|In progress','Review|Ready','Release|Complete'].map(row => <div>{row.split('|').map(word => <span>{word}</span>)}</div>)}</div>}{" "}{kind === 'accordion' && <div class="mini-accordion"><b>Details <span><ds-icon type="chevron-down"></ds-icon></span></b><i></i><i></i><b>More information <span><ds-icon type="chevron-right"></ds-icon></span></b></div>}{" "}{kind === 'list' && <div class="mini-list">{['Research','Design','Build'].map((name,i) => <div><i>{i+1}</i><span>{name}</span><b><ds-icon type="chevron-right"></ds-icon></b></div>)}</div>}{" "}{['page','document','panel','container'].includes(kind) && <div class={`screen screen-${kind}`}><div class="screen-top"><i></i><i></i><i></i></div><div class="screen-body"><aside><i></i><i></i><i></i></aside><div class="screen-main"><b></b><i></i><i></i><div class="screen-cards"><span></span><span></span><span></span></div></div><div class="screen-detail"><i></i><i></i></div></div></div>}{" "}</div>{" "}<div class="caption"><h3>{title}</h3><p>{description}</p><span class="open" aria-hidden="true"><ds-icon type="right"></ds-icon></span></div>{" "}</a>
    ))}{" "}</ds-bento>{" "}<nav class="directory" aria-label={`Explore ${layer.name}`}><h2>Explore {layer.name}</h2><LargeDirectoryList entries={layer.entries} /></nav>{" "}</section>{" "}</>);
}
