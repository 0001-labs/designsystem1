/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import { byComponent, componentName, constraints } from '../../../ds1/1-root/coFNaq-constraints/constraints/constraints';

const files = assets(import.meta.url, { scoped: './ConstraintList.scoped.css' });

export default async function ConstraintList(ctx: Ctx<any>) {
  ctx.use(files);
  const { component } = ctx.props as { component?: string };
  const groups = component
    ? [[component, constraints.filter(c => c.components.includes(component))] as const]
    : byComponent();
  const pages = Object.keys(import.meta.glob('../content/docs/*/*.{md,mdx}'));
  const page = (tag: string) => pages.find(path => path.endsWith(`/${tag.replace(/^ds-/, '')}.mdx`) || path.endsWith(`/${tag.replace(/^ds-/, '')}.md`))
    ?.replace('../content/docs', '').replace(/\.mdx?$/, '/');
  return ctx.scope(files.cid, <><div class="constraint-list">{" "}{groups.map(([tag, rules]) => (
    <section id={component ? undefined : tag}>{" "}{!component && <h3>{page(tag) ? <a href={page(tag)}>{componentName(tag)}</a> : componentName(tag)}</h3>}{" "}<dl>{" "}{rules.map(({ code, rule, why }) => (
          <div class="constraint" id={code}>{" "}<dt><code>{code}</code></dt>{" "}<dd>{rule}{why && <> {why}</>}</dd>{" "}</div>
        ))}{" "}</dl>{" "}</section>
  ))}{" "}</div>{" "}</>);
}
