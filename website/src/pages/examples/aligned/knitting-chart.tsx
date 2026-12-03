/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./knitting-chart.css"], scripts: ["./knitting-chart.client.ts"] });

export default async function KnittingChart(ctx: Ctx<any>) {
  ctx.use(files);
  const yarns = [
    { key: '.', name: 'Ecru', shade: '101', colour: '#fbfaf6', symbol: '' },
    { key: 'r', name: 'Madder', shade: '452', colour: '#a8322d', symbol: '×' },
    { key: 'i', name: 'Indigo', shade: '568', colour: '#2d3f6c', symbol: '•' },
    { key: 'p', name: 'Peat', shade: '127', colour: '#5b3f2f', symbol: '▴' },
    { key: 'y', name: 'Mustard', shade: '214', colour: '#d49b2a', symbol: '○' },
    { key: 'm', name: 'Moss', shade: '339', colour: '#6c7d3b', symbol: '/' },
  ];
  return <><AlignedStudy slug="knitting-chart" theme="light">{" "}<main class="stage knit">{" "}<div class="chart-wrap" id="wrap" data-own-keys tabindex="0" aria-label="Chart A. Up and down arrows move the round counter.">{" "}<svg id="chart" aria-hidden="true"></svg>{" "}<div class="magnet" id="magnet"></div>{" "}<div class="current" id="current"></div>{" "}</div>{" "}<div class="nums left" id="numsLeft" aria-hidden="true"></div>{" "}<div class="nums right" id="numsRight" aria-hidden="true"></div>{" "}<div class="nums bottom" id="numsBottom" aria-hidden="true"></div>{" "}<aside class="leaflet">{" "}<p class="maker">Strikkestua Haugen, pattern 31</p>{" "}<h1>Fjellstjerne</h1>{" "}<p class="what">Chart A, the yoke. Worked in the round from the bottom up; read every round from right to left.</p>{" "}<h2>Key</h2>{" "}<ul class="key">{" "}{yarns.map(y => <li><span class="sw" style={`--c: ${y.colour}`}>{y.symbol}</span><span>{y.name}</span><span class="shade">{y.shade}</span></li>)}{" "}<li><span class="sw repeat"></span><span>Repeat of 24 stitches</span></li>{" "}</ul>{" "}<h2>Round</h2>{" "}<div class="counter">{" "}<button type="button" id="less" aria-label="Back one round">−</button>{" "}<output id="round" aria-live="polite">1</output>{" "}<button type="button" id="more" aria-label="Forward one round">+</button>{" "}</div>{" "}<p class="band" id="band">Border, peat</p>{" "}</aside>{" "}<p class="gauge">24 stitches and 28 rounds to 10 cm over colourwork on 3.5 mm needles. Carry the floats loosely; catch any longer than five stitches.</p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
