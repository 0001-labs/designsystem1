/** @jsxImportSource @0001-labs/docs-kit */
import SourceLink from '@0001-labs/docs-kit/layout/SourceLink';

export default function MyHeader() {
  return <>
    <a slot="brand" class="site-brand" href="/" aria-label="Design system 1"><span class="site-mark" /></a>
    <SourceLink slot="actions" href="https://github.com/0001-labs/designsystem1" />
  </>;
}
