/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./floor-directory.css"], scripts: ["./floor-directory.client.ts"] });

export default async function FloorDirectory(ctx: Ctx<any>) {
  ctx.use(files);
  const floors = [
    { id: 'R', jp: '屋上', en: 'Rooftop', items: [['屋上庭園', 'Garden'], ['白鷺稲荷', 'Shrine'], ['ビアガーデン', 'Beer garden, summer']], tone: '#7c9a5a', marks: [] },
    { id: '10F', jp: '催事場・レストラン', en: 'Event hall and restaurants', items: [['北海道物産展', 'Hokkaido fair'], ['天ぷら', 'Tempura'], ['蕎麦', 'Soba'], ['洋食', 'Western grill']], tone: '#b0413e', marks: ['WC'] },
    { id: '9F', jp: '美術・呉服', en: 'Art and kimono', items: [['画廊', 'Gallery'], ['茶道具', 'Tea utensils'], ['呉服', 'Kimono'], ['帯', 'Obi']], tone: '#6b4c7a', marks: ['WC'] },
    { id: '8F', jp: '子供・玩具', en: 'Children and toys', items: [['子供服', 'Children’s wear'], ['玩具', 'Toys'], ['文具', 'Stationery'], ['ランドセル', 'School bags']], tone: '#e0a33a', marks: ['WC', '授乳'] },
    { id: '7F', jp: 'リビング', en: 'Home', items: [['食器', 'Tableware'], ['漆器', 'Lacquer'], ['寝具', 'Bedding'], ['台所用品', 'Kitchen']], tone: '#3f7f86', marks: ['WC'] },
    { id: '6F', jp: '紳士服', en: 'Men’s fashion', items: [['スーツ', 'Suits'], ['ワイシャツ', 'Shirts'], ['鞄', 'Bags'], ['仕立て', 'Tailoring']], tone: '#33507a', marks: ['WC'] },
    { id: '5F', jp: '婦人服', en: 'Women’s fashion', items: [['コート', 'Coats'], ['ニット', 'Knitwear'], ['ドレス', 'Dresses'], ['大きいサイズ', 'Larger sizes']], tone: '#c0577a', marks: ['WC', '免税'] },
    { id: '4F', jp: '婦人服', en: 'Women’s designers', items: [['国内デザイナー', 'Japanese designers'], ['海外ブランド', 'From abroad'], ['フォーマル', 'Formal']], tone: '#d07c8f', marks: ['WC'] },
    { id: '3F', jp: '婦人雑貨', en: 'Women’s accessories', items: [['帽子', 'Hats'], ['手袋', 'Gloves'], ['傘', 'Umbrellas'], ['スカーフ', 'Scarves']], tone: '#8a6a3c', marks: ['WC'] },
    { id: '2F', jp: '婦人靴・鞄', en: 'Shoes and handbags', items: [['婦人靴', 'Shoes'], ['ハンドバッグ', 'Handbags'], ['修理', 'Repairs']], tone: '#5e5e5e', marks: ['WC'] },
    { id: '1F', jp: '化粧品・宝飾', en: 'Cosmetics and jewellery', items: [['化粧品', 'Cosmetics'], ['香水', 'Perfume'], ['宝飾', 'Jewellery'], ['案内所', 'Information']], tone: '#c49a2c', marks: ['案内'], here: true },
    { id: 'B1', jp: '食料品', en: 'Food hall', items: [['和菓子', 'Wagashi'], ['洋菓子', 'Cakes'], ['惣菜', 'Delicatessen'], ['弁当', 'Bento']], tone: '#4d7a46', marks: ['WC'] },
    { id: 'B2', jp: '生鮮・酒', en: 'Fresh food and sake', items: [['鮮魚', 'Fish'], ['精肉', 'Meat'], ['青果', 'Greengrocer'], ['日本酒', 'Sake']], tone: '#2f6b4f', marks: ['駅'] },
  ];
  return <><AlignedStudy slug="floor-directory" theme="light">{" "}<main class="stage floors-board" lang="ja">{" "}<h1 class="name"><span class="jp">白鷺百貨店</span><span class="sub">銀座本店　フロアガイド</span></h1>{" "}<svg class="seal" viewBox="0 0 80 80" aria-label="白鷺の印" role="img">{" "}<defs>{" "}<filter id="ink" x="-10%" y="-10%" width="120%" height="120%">{" "}<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />{" "}<feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" result="moved" />{" "}<feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="1" seed="3" result="blots" />{" "}<feColorMatrix in="blots" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.75" result="mask" />{" "}<feComposite in="moved" in2="mask" operator="in" />{" "}</filter>{" "}</defs>{" "}<g filter="url(#ink)">{" "}<circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" stroke-width="4" />{" "}<circle cx="40" cy="40" r="30.5" fill="none" stroke="currentColor" stroke-width="1.2" />{" "}<text x="40" y="38" text-anchor="middle" class="seal-big">白鷺</text>{" "}<text x="40" y="54" text-anchor="middle" class="seal-small">百貨店</text>{" "}</g>{" "}</svg>{" "}<header class="head" lang="en">{" "}<p class="en-name">Shirasagi Department Store<br />Ginza main store</p>{" "}<p class="hours"><span lang="ja">営業時間</span> 10:00–20:00<br /><span lang="ja">レストラン</span> 11:00–22:00</p>{" "}</header>{" "}<aside class="event">{" "}<p class="event-jp">北海道物産展</p>{" "}<p class="event-en" lang="en">Hokkaido fair, 10F event hall<br />12 to 18 November, last day until 17:00</p>{" "}<p class="event-tag">十階</p>{" "}</aside>{" "}<div class="shaft" aria-hidden="true">{" "}<span class="car" id="car"><span>現在地</span></span>{" "}</div>{" "}<ol class="dir" id="list" data-own-keys>{" "}{floors.map((floor, index) => (
        <li class:list={['floor', { here: floor.here }]} tabindex="0" data-index={index} style={`--tone: ${floor.tone}`}>{" "}<span class="tab" lang="en">{floor.id}</span>{" "}<span class="cat"><b>{floor.jp}</b><i lang="en">{floor.en}</i></span>{" "}<span class="items">{" "}{floor.items.map(([jp, en]) => <span class="item"><b>{jp}</b><i lang="en">{en}</i></span>)}{" "}</span>{" "}<span class="marks">{floor.marks.map(mark => <span>{mark}</span>)}</span>{" "}</li>
      ))}{" "}</ol>{" "}<dl class="legend" lang="en">{" "}<div><dt>WC</dt><dd>Restrooms</dd></div>{" "}<div><dt lang="ja">授乳</dt><dd>Nursing room</dd></div>{" "}<div><dt lang="ja">免税</dt><dd>Tax-free counter</dd></div>{" "}<div><dt lang="ja">案内</dt><dd>Information</dd></div>{" "}<div><dt lang="ja">駅</dt><dd>Subway concourse</dd></div>{" "}</dl>{" "}<p class="here-note"><b>現在地</b><span lang="en">You are here: 1F, Chūō-dōri entrance. Lifts to every floor; escalators from B2 to 9F.</span></p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
