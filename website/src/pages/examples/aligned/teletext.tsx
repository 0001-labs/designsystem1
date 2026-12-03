/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./teletext.css"], scripts: ["./teletext.client.ts"] });

export default async function Teletext(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="teletext" theme="dark">{" "}<main class="stage tt" id="tt">{" "}<h1 class="tt-sr">Lantern teletext</h1>{" "}<div class="tt-set" id="tt-set" aria-hidden="true"></div>{" "}<svg class="tt-page" id="tt-page" viewBox="0 0 40 25" role="img" aria-labelledby="tt-text" data-own-keys></svg>{" "}<div class="tt-sr" id="tt-text" aria-live="polite"></div>{" "}<div class="tt-remote" id="tt-remote" aria-label="Remote control">{" "}<p class="tt-brand">Halcyon</p>{" "}<output class="tt-led" id="tt-led">100</output>{" "}<div class="tt-digits">{" "}<button type="button" data-digit="1">1</button><button type="button" data-digit="2">2</button><button type="button" data-digit="3">3</button>{" "}<button type="button" data-digit="4">4</button><button type="button" data-digit="5">5</button><button type="button" data-digit="6">6</button>{" "}<button type="button" data-digit="7">7</button><button type="button" data-digit="8">8</button><button type="button" data-digit="9">9</button>{" "}<span></span><button type="button" data-digit="0">0</button><span></span>{" "}</div>{" "}<div class="tt-fast" id="tt-fast">{" "}<button type="button" data-fast="0" class="red" aria-label="Red key"></button><button type="button" data-fast="1" class="green" aria-label="Green key"></button><button type="button" data-fast="2" class="yellow" aria-label="Yellow key"></button><button type="button" data-fast="3" class="cyan" aria-label="Cyan key"></button>{" "}</div>{" "}<div class="tt-keys">{" "}<button type="button" id="tt-reveal" aria-pressed="false">Reveal</button><button type="button" data-go="100">Index</button>{" "}</div>{" "}</div>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
