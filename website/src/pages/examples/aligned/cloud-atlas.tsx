/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
interface Genus { key: string; name: string; ab: string; etage: 'high' | 'middle' | 'low'; heights: string; note: string }

const files = assets(import.meta.url, { styles: ["./cloud-atlas.css"], scripts: ["./cloud-atlas.client.ts"] });

export default async function CloudAtlas(ctx: Ctx<any>) {
  ctx.use(files);
  const GENERA: Genus[] = [
    { key: 'ci', name: 'Cirrus', ab: 'Ci', etage: 'high', heights: '6–12 km', note: 'Detached white filaments, often hooked at the end like a comma. Ice throughout; the hooks are crystals falling out of the wind that made them.' },
    { key: 'cc', name: 'Cirrocumulus', ab: 'Cc', etage: 'high', heights: '6–12 km', note: 'Grains or ripples so small that a little finger at arm’s length covers several. Without shading, which tells it from altocumulus. Rare, and brief.' },
    { key: 'cs', name: 'Cirrostratus', ab: 'Cs', etage: 'high', heights: '6–12 km', note: 'A transparent veil, scarcely seen except by the halo it makes: a ring of 22 degrees about the sun or moon. Often the first sign of a warm front.' },
    { key: 'ac', name: 'Altocumulus', ab: 'Ac', etage: 'middle', heights: '2–6 km', note: 'Rolls or rounded masses in rows, partly shaded, each about a thumb’s width at arm’s length. The mackerel sky of the proverb.' },
    { key: 'as', name: 'Altostratus', ab: 'As', etage: 'middle', heights: '2–6 km', note: 'A grey sheet through which the sun shows as if through ground glass. No halo, and no shadows on the ground.' },
    { key: 'ns', name: 'Nimbostratus', ab: 'Ns', etage: 'middle', heights: '1–6 km', note: 'Dark, thick and shapeless, hiding the sun entirely. Rain or snow falls from it continuously and reaches the ground.' },
    { key: 'sc', name: 'Stratocumulus', ab: 'Sc', etage: 'low', heights: '0.5–2 km', note: 'Grey and white lumps or rolls in a layer, almost always with dark parts. The commonest cloud on Earth.' },
    { key: 'st', name: 'Stratus', ab: 'St', etage: 'low', heights: '0–0.5 km', note: 'A grey layer with a uniform base, which may give drizzle. Hills disappear into it; on the ground it is fog.' },
    { key: 'cu', name: 'Cumulus', ab: 'Cu', etage: 'low', heights: '0.6–2 km', note: 'Detached and dense, with a flat base and sharp, sprouting tops. Brilliant white where the sun strikes it.' },
    { key: 'cb', name: 'Cumulonimbus', ab: 'Cb', etage: 'low', heights: '0.5–12 km', note: 'Heavy and dense, of great vertical extent, its upper part smooth or fibrous and spread like an anvil. Thunder, lightning, hail.' },
  ];
  const ETAGES: { key: 'high' | 'middle' | 'low'; fr: string; en: string }[] = [
    { key: 'high', fr: 'Étage supérieur', en: 'High clouds' },
    { key: 'middle', fr: 'Étage moyen', en: 'Middle clouds' },
    { key: 'low', fr: 'Étage inférieur', en: 'Low clouds, and those of great height' },
  ];
  return <><AlignedStudy slug="cloud-atlas" theme="dark">{" "}<main class="stage ca">{" "}<header class="ca-head">{" "}<p class="ca-plate">Planche IV</p>{" "}<h1>The ten genera, by height</h1>{" "}<p class="ca-swipe">The plate is wider than the screen: swipe along it.</p>{" "}</header>{" "}<div class="ca-scale" id="scale" aria-hidden="true"></div>{" "}<div class="ca-frame" id="frame"><svg class="ca-art" id="art" role="group" aria-label="The ten genera drawn at their heights"></svg></div>{" "}<aside class="ca-key">{" "}{ETAGES.map(etage => (
        <section>{" "}<h2><span lang="fr">{etage.fr}</span></h2>{" "}<ul>{" "}{GENERA.filter(g => g.etage === etage.key).map(g => (
              <li><button type="button" class="ca-row" data-key={g.key}><b>{g.ab}</b><i>{g.name}</i><span>{g.heights}</span></button></li>
            ))}{" "}</ul>{" "}</section>
      ))}{" "}<div class="ca-note" aria-live="polite"><p class="ca-note-name" id="note-name"></p><p id="note"></p></div>{" "}</aside>{" "}<p class="ca-foot">Atlas of clouds for the use of observers, Société des Nuages, Paris. Drawn from photographs; the heights are those of temperate latitudes.</p>{" "}</main>{" "}</AlignedStudy>{" "}<script type="application/json" id="ca-genera" set:html={JSON.stringify(GENERA).replaceAll('<', '\\u003c')} />{" "}</>;
}
