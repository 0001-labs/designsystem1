/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./dos-installer.css"], scripts: ["./dos-installer.client.ts"] });

export default async function DosInstaller(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="dos-installer" theme="dark">{" "}<main class="stage dos">{" "}<h1 class="dos-sr">Garden Setup</h1>{" "}<div class="dos-screen" id="screen" tabindex="0" role="application" aria-label="Garden Setup. Arrow keys up and down choose, Space selects, Enter continues, F1 help, F3 exit." aria-describedby="said"></div>{" "}<p class="dos-sr" id="said" aria-live="polite"></p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
