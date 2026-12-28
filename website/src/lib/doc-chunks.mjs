export function docChunk(id) {
  if (/\/node_modules\/(?:@lit\/reactive-element|lit(?:-element|-html)?)\/|\/ds1\/1-root\/(?:sheets|adopt-sheet|light-dom)\.ts$/.test(id)) return 'lit';
  if (/\/ds1\/1-root\/(?:copy-text|failures|feedback-words|toast-queue)\.ts$/.test(id)) return 'feedback';
  if (/\/ds1\/(?:4-page\/app-scale|1-root\/(?:grid|constraints\/constraint-shortcut))\.ts$/.test(id)) return 'grid';
}
