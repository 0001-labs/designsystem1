/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
interface Props { title: string; src: string; height: number; }

const files = assets(import.meta.url, { styles: ["./ExampleDevice.css"], scripts: ["./ExampleDevice.client.ts"] });

export default async function ExampleDevice(ctx: Ctx<any>) {
  ctx.use(files);
  const { title, src, height } = ctx.props;
  return <><div class="example-device" style={`--example-height: ${height}px;`}>{" "}<ds-window class="example-device-glass" kind="macos-compact" label={title} address={src}>{" "}<ds-device-bezel frameless asset-base="/examples/visual-kit/" browser="safari" time="00:01" address={src}>{" "}<iframe src={src} title={`${title} — interactive preview`} loading="lazy"></iframe>{" "}</ds-device-bezel>{" "}</ds-window>{" "}</div>{" "}</>;
}
