/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./auction-catalogue.css"], scripts: ["./auction-catalogue.client.ts"] });

export default async function AuctionCatalogue(ctx: Ctx<any>) {
  ctx.use(files);
  const LOTS = [
    {
      number: 112, image: 'cup.jpg', page: 46, alt: 'A speckled enamel mug in oatmeal and white, on grey paper',
      title: 'An enamel camping mug, speckled, early twenty-first century',
      text: 'Of cylindrical form, the oatmeal glaze flecked with white like a night sky that has given up, with a loop handle and rolled rim. Bought for one camping trip and used every morning for nine years since. Height 9 cm.',
      estimate: '€4–6',
      provenance: 'An outdoor shop on Nørrebrogade, 2016; a tent near Silkeborg for two nights; thence by descent to the draining board.',
      literature: 'Mentioned in a text message, 14 March 2019: “have you seen my mug”.',
      exhibited: 'The windowsill, intermittently, 2017 to the present.',
      condition: 'A chip to the enamel at the rim, at three o’clock, consistent with Tuesdays. Handle hot when full. Tea staining, not reversible, not regretted.',
      pencil: 'ours?',
    },
    {
      number: 113, image: 'chair.jpg', page: 48, alt: 'A wooden side chair with a spindle back and worn pink paint',
      title: 'A turned side chair with a spindle back, traces of pink',
      text: 'Of joined construction, the crest rail and seat rails keeping an earlier pink paint, rubbed back to the wood by elbows. One leg a millimetre short, so that the chair joins in conversations. Height 86 cm.',
      estimate: '€40–60',
      provenance: 'A street corner in Vesterbro, put out with a note reading “works”; carried up three flights by the present owner.',
      literature: 'Unpublished.',
      exhibited: 'At the head of the table for birthdays, 2018, 2021 and 2023.',
      condition: 'The short leg as noted. A coat has hung on the back since October; buyers should not expect the coat.',
      pencil: 'the one with the coat',
    },
    {
      number: 114, image: 'headphones.jpg', page: 51, alt: 'Mint over-ear headphones lying on paper, half pink and half mint',
      title: 'A pair of mint over-ear headphones, with cable',
      text: 'The headband let out to its second notch and never moved again; the cable with a knot that has outlived two telephones. Photographed on the owner’s two best sheets of paper.',
      estimate: '€25–35',
      provenance: 'A birthday, 2020; the 7.42 to Roskilde most weekdays thereafter.',
      literature: 'Reviewed in a group chat, 2021: “they’re fine”.',
      exhibited: 'Round the neck, unworn, for whole afternoons.',
      condition: 'Left cushion flaking at the seam. The right cup holds the last song played; the house cannot say which.',
      pencil: 'bid to 30, no more',
    },
    {
      number: 115, image: 'room.jpg', page: 52, alt: 'An empty white room with a curtain and one wooden folding chair',
      title: 'The room itself, as found, with folding chair',
      text: 'A white sitting room of about sixteen square metres, offered with its curtain, one folding chair and the light at about four in the afternoon, which cannot be guaranteed in winter.',
      estimate: 'On request',
      provenance: 'Rented, 2015 to date. The landlord has been informed and is not amused.',
      literature: 'Letting agent’s particulars, 2015, page 2, as “bright”.',
      exhibited: 'Upper left of every video call since 2020.',
      condition: 'The radiator knocks at night. One corner of the rug curls up and cannot be persuaded. Viewing strongly recommended.',
      pencil: 'how would we even move it',
    },
  ];
  return <><AlignedStudy slug="auction-catalogue" theme="light">{" "}<main class="stage ac" id="ac">{" "}<p class="ac-head ac-head-left">Domestic Interiors, including Things Nobody Thought to Keep</p>{" "}<p class="ac-head ac-head-right">Holm <span>&amp;</span> Larkin, Copenhagen</p>{" "}{LOTS.map((lot, index) => (
      <figure class="ac-plate" data-lot={lot.number} hidden={index > 0}>{" "}<img src={`/examples/images/${lot.image}`} alt={lot.alt} />{" "}<figcaption>Lot {lot.number}, actual size not shown</figcaption>{" "}</figure>
    ))}{" "}{LOTS.map((lot, index) => (
      <article class="ac-lot" data-lot={lot.number} hidden={index > 0} aria-labelledby={`ac-title-${lot.number}`}>{" "}<div class="ac-top">{" "}<p class="ac-number" aria-label={`Lot ${lot.number}`}>{lot.number}</p>{" "}<p class="ac-estimate"><span>Estimate</span>{lot.estimate}</p>{" "}<p class="ac-pencil" aria-label={`Pencilled in the margin: ${lot.pencil}`}>{lot.pencil}</p>{" "}</div>{" "}<h1 id={`ac-title-${lot.number}`}>{lot.title}</h1>{" "}<p class="ac-text">{lot.text}</p>{" "}<dl class="ac-notes">{" "}<div><dt>Provenance</dt><dd>{lot.provenance}</dd></div>{" "}<div><dt>Literature</dt><dd>{lot.literature}</dd></div>{" "}<div><dt>Exhibited</dt><dd>{lot.exhibited}</dd></div>{" "}<div><dt>Condition</dt><dd>{lot.condition}</dd></div>{" "}</dl>{" "}<form class="ac-bid" onsubmit="return false">{" "}<label>Commission bid on lot {lot.number}, up to €<input type="text" inputmode="numeric" size="5" aria-label={`Highest bid on lot ${lot.number} in euros`} /></label>{" "}<label>Paddle <input type="text" size="4" aria-label="Paddle number" /></label>{" "}</form>{" "}</article>
    ))}{" "}<div class="ac-lots" role="group" aria-label="Lots in this part of the sale">{" "}{LOTS.map((lot, index) => (
        <button type="button" data-lot={lot.number} aria-pressed={index === 0 ? 'true' : 'false'}>{" "}<img src={`/examples/images/${lot.image}`} alt="" />{" "}<span>{lot.number}</span>{" "}</button>
      ))}{" "}</div>{" "}<p class="ac-folio ac-folio-left" id="folio-left">{LOTS[0].page}</p>{" "}<p class="ac-folio ac-folio-right" id="folio-right">{LOTS[0].page + 1}</p>{" "}<p class="ac-sale">Sale 4471, Thursday 21 November at ten. Buyer’s premium 25%.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
