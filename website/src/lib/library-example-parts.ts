export const LIBRARIES = {
  slate: { name: 'Slate', id: 'SLATE_ID', version: 1 },
  lagoon: { name: 'Lagoon', id: 'LAGOON_ID', version: 1 },
  bloom: { name: 'Bloom', id: 'BLOOM_ID', version: 1 },
  grove: { name: 'Grove', id: 'GROVE_ID', version: 1 },
  signal: { name: 'Signal', id: 'SIGNAL_ID', version: 1 },
  graphite: { name: 'Graphite', id: 'GRAPHITE_ID', version: 1 },
  voyage: { name: 'Voyage', id: 'VOYAGE_ID', version: 1 },
  studio: { name: 'Studio', id: 'STUDIO_ID', version: 1 },
  atelier: { name: 'Atelier', id: 'pzjtr1r25rp4b8xv6991', version: 1 },
  nook: { name: 'Nook', id: 'NOOK_ID', version: 1 },
  birdie: { name: 'Birdie', id: 'BIRDIE_ID', version: 1 },
  tally: { name: 'Tally', id: 'bbw9m8gdy3815th5cgvx', version: 2 },
} as const;

const published = (id: string) => !id.endsWith('_ID');
export const library = (key: keyof typeof LIBRARIES) => {
  const { id, version } = LIBRARIES[key];
  return { ...LIBRARIES[key], href: published(id) ? `https://designsystem1.com/ds1/${id}/v/${version}.css` : `/examples/libraries/${key}.css` };
};
