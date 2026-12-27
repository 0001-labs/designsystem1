import { DOC_EXAMPLES } from '../../../shared/doc-examples';

const hidden = new Set(DOC_EXAMPLES.filter(example => !example.published).map(example => example.id));

export function filterDocExamples(response: Response): Response {
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return response;
  const result = new HTMLRewriter().on('[data-doc-example]', {
    element(element) { if (hidden.has(element.getAttribute('data-doc-example') ?? '')) element.remove(); },
  }).transform(new Response(response.body, response));
  result.headers.set('Cache-Control', 'no-store');
  result.headers.delete('Content-Length');
  result.headers.delete('ETag');
  return result;
}
