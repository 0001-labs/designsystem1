/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./telegram.css"], scripts: ["./telegram.client.ts"] });

export default async function Telegram(ctx: Ctx<any>) {
  ctx.use(files);
  const MESSAGE = 'MOTHER GONE TO AUNT VI TILL FRIDAY STOP CAT HAS TAKEN YOUR CHAIR STOP REFUSES SARDINES REFUSES CREAM REFUSES ME STOP SLEEPS ON YOUR GREEN JUMPER AND WILL NOT BE MOVED STOP PLEASE COME HOME STOP CAT SAYS NOTHING BUT MEANS IT = ROSE';
  const words = MESSAGE.replace('= ', '').split(' ').length;
  const ROUTING = [
    ['Prefix', 'LT', 3],
    ['Code', 'GBX', 4],
    ['Office of origin', 'BRIDPORT', 9],
    ['Words', String(words), 4],
    ['Handed in at', '11.52', 6],
    ['Received', '12.07', 5],
    ['By', 'A.W.', 4],
  ] as const;
  return <><AlignedStudy slug="telegram" theme="light">{" "}<main class="stage tg">{" "}<header class="tg-head">{" "}<p class="tg-co">Northern Telegraph Company</p>{" "}<p class="tg-no">No. 4471 <span>Series B</span></p>{" "}</header>{" "}<h1 class="tg-title">Inland Telegram</h1>{" "}<div class="tg-route" role="group" aria-label="Service instructions">{" "}{ROUTING.map(([label, value, w]) => <p style={`--w:${w}`}><span>{label}</span><b>{value}</b></p>)}{" "}</div>{" "}<div class="tg-stamp" aria-label="Received stamp: Alderwick, 14 November 1926, 12.10">{" "}<svg viewBox="0 0 8 8" aria-hidden="true">{" "}<defs><path id="tg-arc" d="M 1.2 4 A 2.8 2.8 0 0 1 6.8 4" /><path id="tg-arc2" d="M 1.05 4 A 2.95 2.95 0 0 0 6.95 4" /></defs>{" "}<circle cx="4" cy="4" r="3.6" /><circle cx="4" cy="4" r="2.3" />{" "}<text class="tg-arc"><textPath href="#tg-arc" startOffset="50%">ALDERWICK</textPath></text>{" "}<text class="tg-arc"><textPath href="#tg-arc2" startOffset="50%" dominant-baseline="hanging">T. O.</textPath></text>{" "}<text x="4" y="3.75" class="tg-date">14 NO 26</text>{" "}<text x="4" y="4.75" class="tg-date">12.10</text>{" "}</svg>{" "}</div>{" "}<p class="tg-label tg-to-label">To</p>{" "}<div class="tg-to" id="tg-to" aria-label="mrs h pell 14 chandlers row alderwick" role="img"></div>{" "}<div class="tg-message" id="tg-message" aria-label={MESSAGE.toLowerCase()} role="img"></div>{" "}<aside class="tg-pencil" aria-label="Clerk’s notes">{" "}<p>{words} wds</p>{" "}<p>3/5 pd</p>{" "}<p class="tg-note">“cat” twice, charged twice</p>{" "}</aside>{" "}<p class="tg-small">{" "}Should any word of this telegram be doubted, it will be repeated at half the charge first paid, and the half refunded if it proves wrong. Any enquiry respecting it should be made at the office of delivery, and this form should accompany it.{" "}</p>{" "}<p class="tg-boy">Delivered by messenger 12.31. No reply paid.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
