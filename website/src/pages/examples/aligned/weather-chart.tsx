/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./weather-chart.css"], scripts: ["./weather-chart.client.ts"] });

export default async function WeatherChart(ctx: Ctx<any>) {
  ctx.use(files);
  return <><AlignedStudy slug="weather-chart" theme="light">{" "}<main class="stage wx" id="wx">{" "}<svg class="wx-map" id="map" role="img" aria-labelledby="wx-title wx-valid"></svg>{" "}<section class="wx-title">{" "}<p class="wx-office">Coastal Weather Office</p>{" "}<h1 id="wx-title">Surface pressure</h1>{" "}<p class="wx-valid" id="wx-valid">Analysis, 00 UTC Saturday 14 November 2026</p>{" "}<div class="wx-steps" role="group" aria-label="Chart time">{" "}<button type="button" data-step="0" aria-pressed="true">Analysis</button>{" "}<button type="button" data-step="1" aria-pressed="false">T+24</button>{" "}<button type="button" data-step="2" aria-pressed="false">T+48</button>{" "}</div>{" "}<p class="wx-summary" id="wx-summary"></p>{" "}</section>{" "}<aside class="wx-key" aria-label="Key">{" "}<svg class="wx-fronts" viewBox="0 0 6 3" aria-hidden="true" id="key-fronts"></svg>{" "}<ul class="wx-front-names"><li>Cold front</li><li>Warm front</li><li>Occlusion</li></ul>{" "}<svg class="wx-model" viewBox="0 0 12 5" aria-hidden="true" id="key-model"></svg>{" "}<p class="wx-note">Isobars every 4 hPa. Wind in knots: a long feather is ten, a short one five.</p>{" "}</aside>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
