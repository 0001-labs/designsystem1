const face = /\/ds1\/1-root\/(?:app-layout|attach-overlay|choice-contrast|component-metrics|component-visibility|copy-text|cut-fade|define|device|failures|i18n|overlay|preferences|scaling|shape|text-contrast|theme|toast-queue)\.ts$/;
const components = /\/ds1\/(?:2-core\/ds-(?:avatar|button|icon|tag|text)|3-unit\/ds-(?:row|sidebar|table-of-contents)|4-page\/(?:app-scale|ds-app|ds-page))\.ts$/;
const shell = /\/(?:website\/src\/components\/(?:FeedbackLoop|TableOfContents)\.client|website\/src\/lib\/owner|shared\/editor-navigation)\.ts$/;
const lit = /\/node_modules\/(?:@lit\/reactive-element|lit(?:-element|-html)?)\//;

export function docChunk(id) {
  if (lit.test(id)) return 'lit';
  if (face.test(id) || components.test(id) || shell.test(id) || id.includes('/ds1/2-core/generated/icons-immediate.ts')) return 'docs-shell';
}
