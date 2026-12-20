export const SECTIONS = [
  { key: 'signage', title: 'Signs', about: 'Wayfinding, boards and signs on walls, roads and platforms.' },
  { key: 'editorial', title: 'Print', about: 'Newspapers, books, magazines and the slips tucked into them.' },
  { key: 'packaging', title: 'Packaging', about: 'Tins, boxes, wrappers and labels.' },
  { key: 'interfaces', title: 'Screens', about: 'Interfaces from teletext to glossy buttons, and imagined ones.' },
  { key: 'science', title: 'Plates', about: 'Specimens, atlases and scientific plates.' },
  { key: 'games', title: 'Games', about: 'Boards, cards and puzzles, many of them playable.' },
  { key: 'maps', title: 'Maps and charts', about: 'Maps, diagrams and charts of odd things.' },
  { key: 'forms', title: 'Forms and tickets', about: 'Forms, tickets, menus, manuals and documents.' },
  { key: 'music', title: 'Music', about: 'Scores, sleeves, instruments and the rooms they are played in.' },
  { key: 'sites', title: 'Sites', about: 'Kinds of websites, played straight for unlikely subjects.' },
] as const;
export type SectionKey = (typeof SECTIONS)[number]['key'];

export interface Study {
  section: SectionKey;
  slug: string;
  title: string;
  after: string;
}

export const STUDIES: Study[] = [
  { section: 'music', slug: 'concert-poster', title: 'Concert poster', after: 'A Swiss concert poster: asymmetric fields and one enormous figure' },
  { section: 'signage', slug: 'floor-directory', title: 'Floor directory', after: 'A Tokyo department store’s floor guide, floors as rows, a red seal' },
  { section: 'signage', slug: 'departures', title: 'Departures', after: 'A split-flap board, one flap a square, to the birds’ winter grounds' },
  { section: 'sites', slug: 'web-portal', title: 'Web portal', after: 'A 1997 web portal: Times, blue links, bevelled tables, a visitor counter' },
  { section: 'signage', slug: 'wayfinding', title: 'Wayfinding', after: 'Museum wayfinding: arrows the size of fields and wall labels' },
  { section: 'science', slug: 'herbarium', title: 'Herbarium', after: 'A herbarium sheet: a pressed specimen, its label and the collector’s notes' },
  { section: 'forms', slug: 'flat-pack', title: 'Flat pack', after: 'A wordless flat-pack manual, its steps in order' },
  { section: 'editorial', slug: 'cookbook', title: 'Cookbook', after: 'A cookbook spread, the picture on whole fields' },
  { section: 'forms', slug: 'timetable', title: 'Timetable', after: 'A national railway’s printed timetable, in blue and yellow' },
  { section: 'games', slug: 'crossword', title: 'Crossword', after: 'A newspaper crossword you can fill in, one cell a square' },
  { section: 'maps', slug: 'blueprint', title: 'Blueprint', after: 'An architect’s floor plan in blueprint, the rooms in squares' },
  { section: 'packaging', slug: 'drug-facts', title: 'Drug facts', after: 'Pharmacy packaging and its facts panel' },
  { section: 'editorial', slug: 'comic-strip', title: 'Comic strip', after: 'Panels on fields, halftone and balloons' },
  { section: 'maps', slug: 'transit-map', title: 'Transit map', after: 'A transit map, its lines at 90° and 45° on the squares' },
  { section: 'interfaces', slug: 'classic-desktop', title: 'Classic desktop', after: 'A one-bit desktop of 1984, its windows on whole squares' },
  { section: 'maps', slug: 'annual-report', title: 'Annual report', after: 'An annual report’s figures as waffle charts of squares' },
  { section: 'forms', slug: 'receipt', title: 'Receipt', after: 'A long thermal receipt that prints poems' },
  { section: 'interfaces', slug: 'teletext', title: 'Teletext', after: 'Teletext pages, block graphics and seven colours' },
  { section: 'science', slug: 'star-atlas', title: 'Star atlas', after: 'A star atlas plate, constellations on a grid of declination' },
  { section: 'music', slug: 'sheet-music', title: 'Sheet music', after: 'A page of a score, its staves on the squares' },
  { section: 'packaging', slug: 'tea-tin', title: 'Tea tin', after: 'An ornate tea tin\'s label and its steeping guide' },
  { section: 'games', slug: 'chess-problem', title: 'Chess problem', after: 'A chess problem book\'s page, mate in two' },
  { section: 'sites', slug: 'stone-shop', title: 'Stone shop', after: 'An online shop\'s product grid, selling stones' },
  { section: 'music', slug: 'drum-machine', title: 'Drum machine', after: 'A step sequencer: sixteen steps, playable' },
  { section: 'sites', slug: 'news-front', title: 'News front page', after: 'A news site\'s dense front page about one small town' },
  { section: 'interfaces', slug: 'chat-room', title: 'Chat room', after: 'An early chat room client, the regulars of a pond' },
  { section: 'games', slug: 'minesweeper', title: 'Mushroom sweeper', after: 'A minesweeper field as mushroom foraging, playable' },
  { section: 'science', slug: 'weather-chart', title: 'Weather chart', after: 'A synoptic weather chart: isobars, fronts and station plots' },
  { section: 'packaging', slug: 'chocolate-bar', title: 'Chocolate bar', after: 'A chocolate bar\'s wrapper and its squares, each a piece' },
  { section: 'editorial', slug: 'field-guide', title: 'Field guide', after: 'A bird field guide\'s plate with range maps' },
];

export const studyHref = (slug: string) => `/examples/aligned/${slug}/`;

export function studyAt(slug: string) {
  const index = STUDIES.findIndex(study => study.slug === slug);
  if (index < 0) throw new Error(`No aligned study called ${slug}`);
  const count = STUDIES.length;
  return {
    study: STUDIES[index],
    previous: STUDIES[(index + count - 1) % count],
    next: STUDIES[(index + 1) % count],
  };
}
