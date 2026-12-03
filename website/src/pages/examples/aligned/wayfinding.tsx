/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./wayfinding.css"], scripts: ["./wayfinding.client.ts"] });

export default async function Wayfinding(ctx: Ctx<any>) {
  ctx.use(files);
  const pictos: Record<string, { name: string; draw: string }> = {
    stairs: { name: 'Stairs', draw: '<path d="M2 10h2v-2h2v-2h2v-2h2v-2" fill="none" stroke-width="1.4" stroke-linejoin="miter"/><circle cx="4.2" cy="2.6" r="1.1"/>' },
    lift: { name: 'Lift', draw: '<rect x="2" y="1.5" width="8" height="9" fill="none" stroke-width="1.2"/><path d="M6 3l2 2.4H4z M6 9l2-2.4H4z" stroke="none"/>' },
    cafe: { name: 'Café', draw: '<path d="M2.5 5h6v3.2a2.3 2.3 0 0 1-2.3 2.3H4.8a2.3 2.3 0 0 1-2.3-2.3z" stroke="none"/><path d="M8.5 6h0.8a1.3 1.3 0 0 1 0 2.6H8.4" fill="none" stroke-width="0.9"/><path d="M4.5 1.5c-.8 1 .8 1.5 0 2.6M6.6 1.5c-.8 1 .8 1.5 0 2.6" fill="none" stroke-width="0.7"/>' },
    cloakroom: { name: 'Cloakroom', draw: '<path d="M6 4.6V3.8a1.2 1.2 0 1 0-1.2-1.2" fill="none" stroke-width="0.9"/><path d="M6 4.6L1.5 8.6h9z" fill="none" stroke-width="1" stroke-linejoin="round"/>' },
    toilets: { name: 'Toilets', draw: '<circle cx="3.5" cy="2.4" r="1.1"/><path d="M2.4 4h2.2v6.5H2.4z" stroke="none"/><circle cx="8.5" cy="2.4" r="1.1"/><path d="M8.5 3.9l2 4h-1.3v2.6H7.8V7.9H6.5z" stroke="none"/><path d="M6 1v10" stroke-width="0.4"/>' },
    info: { name: 'Information', draw: '<circle cx="6" cy="6" r="4.6" fill="none" stroke-width="1"/><circle cx="6" cy="3.7" r="0.8"/><path d="M5.3 5.2h1.4v4H5.3z" stroke="none"/>' },
    shop: { name: 'Shop', draw: '<path d="M2.5 4.5h7l-0.6 6h-5.8z" stroke="none"/><path d="M4.4 4.5V3.4a1.6 1.6 0 0 1 3.2 0v1.1" fill="none" stroke-width="0.8"/>' },
  };
  const picto = (key: string) => `<svg viewBox="0 0 12 12" class="picto" role="img" aria-label="${pictos[key].name}"><g fill="currentColor" stroke="currentColor">${pictos[key].draw}</g></svg>`;
  const signs = [
    { turn: 180, rooms: '14–19', words: 'European painting, 1850–1950', icons: ['toilets'] },
    { turn: -90, rooms: '20–26', words: 'Prints and drawings, level 2', icons: ['stairs', 'lift'] },
    { turn: 0, rooms: '', words: 'Café, shop and cloakroom', icons: ['cafe', 'shop', 'cloakroom'], big: 'Café' },
    { turn: 90, rooms: '1–6', words: 'Sculpture court, level 0', icons: ['stairs', 'lift', 'info'] },
  ];
  return <><AlignedStudy slug="wayfinding" theme="dark">{" "}<main class="stage way">{" "}<header class="where">{" "}<p class="museum">Harwick Museum of Art</p>{" "}<p class="level"><b>1</b><span>East wing</span></p>{" "}</header>{" "}<ol class="signs" aria-label="Directions from gallery 14">{" "}{signs.map(sign => (
        <li class="sign">{" "}<svg class="arrow" viewBox="0 0 6 6" aria-hidden="true" style={`--turn: ${sign.turn}deg`}><path d="M0.5 2.5H3.25V0.75L5.5 3L3.25 5.25V3.5H0.5Z" /></svg>{" "}<p class="rooms">{sign.rooms || sign.big}</p>{" "}<p class="words">{sign.words}</p>{" "}<span class="icons" set:html={sign.icons.map(picto).join('')} />{" "}</li>
      ))}{" "}</ol>{" "}<ul class="tiles" aria-label="Pictograms">{" "}{Object.keys(pictos).map(key => <li><span class="tile" set:html={picto(key)} /><span class="tile-name">{pictos[key].name}</span></li>)}{" "}</ul>{" "}<section class="room" aria-label="You are in gallery 14">{" "}<p class="room-label">Gallery</p>{" "}<p class="room-number">14</p>{" "}<p class="room-title">The northern light, 1880–1910</p>{" "}</section>{" "}<article class="label one">{" "}<h2>Agnes Mørch</h2>{" "}<p class="who">Danish, 1871–1946</p>{" "}<p class="title"><i>Herring boats leaving the harbour at dawn</i>, 1903</p>{" "}<p>Oil on canvas<br />92 × 141 cm</p>{" "}<p class="credit">Bequest of Johan and Ellen Kvist, 1958<br />1958.114</p>{" "}</article>{" "}<article class="label two">{" "}<h2>Tomas Ehrling</h2>{" "}<p class="who">Swedish, 1866–1931</p>{" "}<p class="title"><i>The white room, Saturday</i>, 1909</p>{" "}<p>Oil on canvas<br />61 × 50 cm</p>{" "}<p class="note">For twenty years Ehrling painted the rooms of his flat with nobody in them, only the light.</p>{" "}<p class="credit">Purchased with support from the Friends of the Museum, 1977<br />1977.9</p>{" "}</article>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
