export const LIBRARIES = {
  slate: { name: 'Slate' },
  lagoon: { name: 'Lagoon' },
  bloom: { name: 'Bloom' },
  grove: { name: 'Grove' },
  signal: { name: 'Signal' },
  graphite: { name: 'Graphite' },
  voyage: { name: 'Voyage' },
  studio: { name: 'Studio' },
  atelier: { name: 'Atelier', id: 'pzjtr1r25rp4b8xv6991', version: 1 },
  nook: { name: 'Nook' },
  birdie: { name: 'Birdie' },
  tally: { name: 'Tally', id: 'bbw9m8gdy3815th5cgvx', version: 2 },
} as const;

export const library = (key: keyof typeof LIBRARIES) => {
  const entry: { name: string; id?: string; version?: number } = LIBRARIES[key];
  return { ...entry, href: entry.id ? `https://designsystem1.com/ds1/${entry.id}/v/${entry.version}.css` : `/examples/libraries/${key}.css` };
};
