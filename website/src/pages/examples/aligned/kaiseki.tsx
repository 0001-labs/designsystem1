/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./kaiseki.css"] });

export default async function Kaiseki(ctx: Ctx<any>) {
  ctx.use(files);
  const COURSES = [
    { n: '一', jp: '先付', dish: '菊花と春菊のお浸し、いくら', en: 'Sakizuke', note: 'Chrysanthemum petals and shungiku steeped in dashi, with salmon roe.' },
    { n: '二', jp: '八寸', dish: '銀杏松葉、柿なます、焼栗、鴨ロース', en: 'Hassun', note: 'Ginkgo nuts on pine needles, persimmon namasu, roast chestnut, duck.' },
    { n: '三', jp: '向付', dish: '鰆の焼霜造り、寒鰤', en: 'Mukōzuke', note: 'Spanish mackerel seared on the skin, winter yellowtail, fresh wasabi.' },
    { n: '四', jp: '焚合', dish: '海老芋、聖護院蕪、穴子', en: 'Takiawase', note: 'Ebi-imo taro, Shōgoin turnip and conger eel, simmered apart, served together.' },
    { n: '五', jp: '焼物', dish: '甘鯛の若狭焼き、はじかみ', en: 'Yakimono', note: 'Tilefish grilled Wakasa style, scales crisp, with a pickled ginger shoot.' },
    { n: '六', jp: '御飯', dish: '松茸ご飯、赤出汁、香の物', en: 'Gohan', note: 'Matsutake rice from the clay pot, red miso soup, the house pickles.' },
    { n: '七', jp: '水菓子', dish: '洋梨と和三盆の寒天', en: 'Mizugashi', note: 'Pear set in kanten with wasanbon sugar.' },
  ];
  function maple(): string {
    const cx = 50;
    const cy = 64;
    const lobes = [
      { angle: -120, length: 22, width: 0.2 },
      { angle: -78, length: 36, width: 0.24 },
      { angle: -38, length: 46, width: 0.24 },
      { angle: 0, length: 52, width: 0.24 },
      { angle: 38, length: 46, width: 0.24 },
      { angle: 78, length: 36, width: 0.24 },
      { angle: 120, length: 22, width: 0.2 },
    ];
    const sinus = 12;
    const at = (deg: number, r: number, side = 0) => {
      const a = ((deg - 90) * Math.PI) / 180;
      const x = cx + r * Math.cos(a) - side * Math.sin(a);
      const y = cy + r * Math.sin(a) + side * Math.cos(a);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    };
    const points: string[] = [at(180, 4)];
    lobes.forEach((lobe, i) => {
      const steps = 21;
      const half = lobe.length * lobe.width * 0.62;
      const edge = (side: number) => {
        const out: string[] = [];
        for (let k = 0; k <= steps; k++) {
          const s = side < 0 ? k / steps : 1 - k / steps;
          const r = sinus * 0.6 + (lobe.length - sinus * 0.6) * s;
          const w = half * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.75)), 0.9) * (1 - 0.25 * s) + (s < 0.15 ? (0.15 - s) * 20 : 0);
          const tooth = k % 3 === 1 && s > 0.3 && s < 0.95 ? 1.6 : 0;
          out.push(at(lobe.angle, r, side * (w + tooth)));
        }
        return out;
      };
      points.push(...edge(-1), at(lobe.angle, lobe.length + 3), ...edge(1));
      if (i < lobes.length - 1) points.push(at((lobe.angle + lobes[i + 1].angle) / 2, sinus));
    });
    points.push(at(180, 5));
    return points.join(' ');
  }
  const leaf = maple();
  return <><AlignedStudy slug="kaiseki" theme="light">{" "}<main class="stage kaiseki">{" "}<svg class="washi" aria-hidden="true" preserveAspectRatio="none">{" "}<filter id="fibres" x="0" y="0" width="1" height="1">{" "}<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="grain" />{" "}<feColorMatrix in="grain" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 -1.4 0.82" result="speck" />{" "}<feTurbulence type="turbulence" baseFrequency="0.003 0.3" numOctaves="2" seed="11" result="long" />{" "}<feColorMatrix in="long" type="matrix" values="0 0 0 0 0.98  0 0 0 0 0.97  0 0 0 0 0.93  0 0 0 5 -3.3" result="fibre" />{" "}<feMerge><feMergeNode in="speck" /><feMergeNode in="fibre" /></feMerge>{" "}</filter>{" "}<rect width="100%" height="100%" filter="url(#fibres)" />{" "}</svg>{" "}<header class="title">{" "}<h1 lang="ja">霜月の献立</h1>{" "}<p class="house" lang="ja">祇園　料亭柚木</p>{" "}<p class="date" lang="ja">令和八年十一月</p>{" "}</header>{" "}<p class="seal" lang="ja" aria-label="Seal of Yuzuki"><span>柚木</span></p>{" "}<ol class="courses">{" "}{COURSES.map(course => (
        <li class="course">{" "}<span class="num" lang="ja">{course.n}</span>{" "}<h2 lang="ja">{course.jp}</h2>{" "}<p class="dish" lang="ja">{course.dish}</p>{" "}<p class="en"><b>{course.en}</b>{course.note}</p>{" "}</li>
      ))}{" "}</ol>{" "}<svg class="leaf" viewBox="0 0 100 100" aria-hidden="true">{" "}<path class="stem" d="M50 64 C 51 78, 54 88, 60 99" />{" "}<polygon points={leaf} />{" "}<g class="veins"><path d="M50 64 L50 16 M50 64 L22 28 M50 64 L78 28 M50 64 L16 56 M50 64 L84 56 M50 64 L32 76 M50 64 L68 76" /></g>{" "}</svg>{" "}<section class="colophon">{" "}<h3>Yuzuki, Gion</h3>{" "}<p>An autumn menu for the eleventh month, served at the hinoki counter from six. Eight seats; one sitting a night.</p>{" "}<p>Seven courses, ¥26,400 a guest. Sake chosen to the courses, ¥9,800: tonight a yamahai from Akita, warmed for the takiawase.</p>{" "}<p class="small">The menu follows the market. Tell us when you book what you cannot eat, and we will cook around it.</p>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
