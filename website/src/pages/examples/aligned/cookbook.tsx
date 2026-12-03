/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./cookbook.css"], scripts: ["./cookbook.client.ts"] });

export default async function Cookbook(ctx: Ctx<any>) {
  ctx.use(files);
  const ingredients = [
    ['2 tbsp', 'dark honey'],
    ['500 ml', 'whole milk'],
    ['6', 'cardamom pods, cracked'],
    ['1 strip', 'orange peel'],
    ['1 tbsp', 'cocoa powder'],
    ['60 g', 'dark chocolate, chopped'],
    ['1 pinch', 'flaky salt'],
  ];
  const method = [
    'Warm the honey in a small pan and let it bubble, without stirring, until it is the colour of strong tea and smells of toffee, 3 to 4 minutes.',
    'Off the heat, pour in a splash of the milk; it will spit and seize. Whisk it smooth, then add the rest of the milk, the cardamom and the peel.',
    'Bring just to a simmer, then leave it to steep off the heat for 5 minutes.',
    'Lift out the pods and peel. Whisk in the cocoa and chocolate over a low heat until glossy.',
    'Pour into warmed mugs and finish with the salt.',
  ];
  return <><AlignedStudy slug="cookbook" theme="light">{" "}<main class="stage spread">{" "}<figure class="plate">{" "}<img src="/examples/images/cup.jpg" alt="A speckled tan enamel mug on a pale grey table, seen from the side" />{" "}<figcaption>The porch mug.</figcaption>{" "}</figure>{" "}<p class="pencil" aria-label="Pencil note: best after the cold swim, more salt">best after the<br />cold swim!<br /><span>more salt</span></p>{" "}<div class="gutter" aria-hidden="true"></div>{" "}<header class="running"><i>Mornings by the lake</i><span>87</span></header>{" "}<h1 class="dish">Burnt honey cocoa</h1>{" "}<p class="headnote">We drink this from the enamel mugs that hang on the porch hook, after the morning swim, when your hands will not quite work. Take the honey further than feels right: it should smell of toffee and a little of smoke, and that bitterness is what keeps the cocoa from being sweet.</p>{" "}<p class="serves"><span>Serves 2</span><span>15 minutes</span></p>{" "}<section class="ingredients" aria-label="Ingredients">{" "}<ul>{ingredients.map(([q, what]) => <li><span class="q">{q}</span><span>{what}</span></li>)}</ul>{" "}</section>{" "}<section class="method" aria-label="Method">{" "}<ol>{method.map(step => <li>{step}</li>)}</ol>{" "}</section>{" "}<aside class="note"><b>For the grown-ups</b> stir a spoon of dark rum in with the salt. For children, stop the honey at the colour of amber.</aside>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
