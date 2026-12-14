import { HTML_EXAMPLES } from '../lib/html-examples';
import ExampleDevice from './ExampleDevice';

export default function HtmlExamples() {
  return HTML_EXAMPLES.map(example => <section class="examples-card" data-doc-example={`html-${example.id}`}>
    <h2>{example.title}</h2>
    <p><a href={`/examples/files/${example.id}.html`} target="_blank" rel="noopener">View example</a> · <a href={`/examples/files/${example.id}.html`} download={`${example.id}.html`}>Download HTML</a></p>
    <div class="not-content" data-ds-not-prose><ExampleDevice src={`/examples/files/${example.id}.html`} title={example.title} height={480} /></div>
  </section>);
}
