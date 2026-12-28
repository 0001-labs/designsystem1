/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { FAMILIES } from '../../../shared/component-directory';

const LAYERS = { 1: 'Root', 2: 'Core', 3: 'Unit', 4: 'View' } as const;

export default function ComponentDirectory(_ctx: Ctx) {
  return <table>
    <thead><tr><th>Component</th><th>HTML</th><th>Tag</th><th>Layer</th></tr></thead>
    <tbody>{FAMILIES.flatMap(({ name, components }) => [
      <tr><th colspan="4" scope="rowgroup">{name}</th></tr>,
      ...components.map(component => <tr>
        <td><a href={component.href}>{component.name}</a></td>
        <td><code>{component.html}</code></td>
        <td>{component.tag && <code>{component.tag}</code>}</td>
        <td>{LAYERS[component.layer]}</td>
      </tr>),
    ])}</tbody>
  </table>;
}
