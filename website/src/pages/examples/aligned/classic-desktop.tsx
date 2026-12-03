/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./classic-desktop.css"], scripts: ["./classic-desktop.client.ts"] });

export default async function ClassicDesktop(ctx: Ctx<any>) {
  ctx.use(files);
  const BITMAPS: Record<string, string[]> = {
    disk: [
      '################',
      '#oo#oooooooo#oo#',
      '#oo#oo##oooo#oo#',
      '#oo#oo##oooo#oo#',
      '#oo#oooooooo#oo#',
      '#oo##########oo#',
      '#oooooooooooooo#',
      '#oooooooooooooo#',
      '#oo##########oo#',
      '#oo#oooooooo#oo#',
      '#oo#o######o#oo#',
      '#oo#oooooooo#oo#',
      '#oo#o####ooo#oo#',
      '#oo#oooooooo#oo#',
      '##o#oooooooo#oo#',
      '################',
    ],
    folder: [
      '................',
      '................',
      '.#####..........',
      '#ooooo#.........',
      '#oooooo########.',
      '#oooooooooooooo#',
      '################',
      '#oooooooooooooo#',
      '#oooooooooooooo#',
      '#oooooooooooooo#',
      '#oooooooooooooo#',
      '#oooooooooooooo#',
      '#oooooooooooooo#',
      '#oooooooooooooo#',
      '################',
      '................',
    ],
    trash: [
      '.....######.....',
      '....#oooooo#....',
      '################',
      '#oooooooooooooo#',
      '################',
      '.#oooooooooooo#.',
      '.#oo#oo#oo#oo##.',
      '.#oo#oo#oo#oo##.',
      '.#oo#oo#oo#oo##.',
      '.#oo#oo#oo#oo##.',
      '.#oo#oo#oo#oo##.',
      '.#oo#oo#oo#oo##.',
      '.#oo#oo#oo#oo##.',
      '.#oooooooooooo#.',
      '..############..',
      '................',
    ],
    page: [
      '..#########.....',
      '..#ooooooo##....',
      '..#ooooooo#o#...',
      '..#ooooooo####..',
      '..#oooooooooo#..',
      '..#o####o###o#..',
      '..#oooooooooo#..',
      '..#o###o####o#..',
      '..#oooooooooo#..',
      '..#o#####o##o#..',
      '..#oooooooooo#..',
      '..#o###o###oo#..',
      '..#oooooooooo#..',
      '..#oooooooooo#..',
      '..############..',
      '................',
    ],
    sheet: [
      '................',
      '.##############.',
      '.#oooooooooooo#.',
      '.#o##o##o##o#o#.',
      '.#oooooooooooo#.',
      '.#o#o#o#o#o#oo#.',
      '.#oooooooooooo#.',
      '.#o##o##o##o#o#.',
      '.#oooooooooooo#.',
      '.#o#o#o#o#o#oo#.',
      '.#oooooooooooo#.',
      '.#o##o##o##o#o#.',
      '.#oooooooooooo#.',
      '.##############.',
      '................',
      '................',
    ],
    seed: [
      '...##...',
      '..#oo#..',
      '.#oooo#.',
      '#oo##oo#',
      '#oo##oo#',
      '.#oooo#.',
      '..#oo#..',
      '...##...',
    ],
  };
  function bitmap(name: string): string {
    const rows = BITMAPS[name];
    const size = rows.length;
    const black: string[] = [];
    const white: string[] = [];
    rows.forEach((row, y) => [...row].forEach((pixel, x) => {
      if (pixel === '#') black.push(`M${x} ${y}h1v1h-1z`);
      if (pixel === 'o') white.push(`M${x} ${y}h1v1h-1z`);
    }));
    return `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="${white.join('')}"/><path fill="#000" d="${black.join('')}"/></svg>`;
  }
  const MENUS = [
    { name: 'File', items: ['Open', 'Duplicate', 'Get Info', '-', 'Put Away', '-', 'Close'] },
    { name: 'Edit', items: ['Undo', '-', 'Cut', 'Copy', 'Paste', 'Clear', 'Select All'] },
    { name: 'View', items: ['by Icon', 'by Name', 'by Date', 'by Size'] },
    { name: 'Special', items: ['Clean Up', 'Shuffle Puzzle', '-', 'Empty Waste', 'Erase Disk'] },
  ];
  const WORKS = new Set(['Clean Up', 'Shuffle Puzzle']);
  return <><AlignedStudy slug="classic-desktop" theme="light">{" "}<main class="stage bitdesk">{" "}<header class="menubar">{" "}<span class="seed" set:html={bitmap('seed')} aria-label="Seedworks"></span>{" "}{MENUS.map(menu => (
        <div class="menu">{" "}<button type="button" class="menu-title" aria-expanded="false">{menu.name}</button>{" "}<ul class="menu-items" role="menu" hidden>{" "}{menu.items.map(item => item === '-'
              ? <li class="rule" role="separator"></li>
              : <li role="none"><button type="button" role="menuitem" data-command={item} disabled={!WORKS.has(item)}>{item}</button></li>)}{" "}</ul>{" "}</div>
      ))}{" "}<time class="menu-clock" id="menu-clock">10:42 AM</time>{" "}</header>{" "}<section class="desk" id="desk" aria-label="Desk">{" "}<button type="button" class="icon" data-icon-x="-5" data-icon-y="1"><span set:html={bitmap('disk')}></span><b>Ingrid’s Disk</b></button>{" "}<button type="button" class="icon" data-icon-x="-5" data-icon-y="5"><span set:html={bitmap('page')}></span><b>Ribbon order</b></button>{" "}<button type="button" class="icon" data-icon-x="-5" data-icon-y="-4"><span set:html={bitmap('trash')}></span><b>Waste</b></button>{" "}<article class="win" data-name="letters" style="--w: 28; --h: 14;">{" "}<header class="bar" data-own-keys tabindex="0" aria-label="Letters window; arrow keys move it a square">{" "}<button type="button" class="close" aria-label="Close Letters"></button>{" "}<h2>Letters</h2>{" "}</header>{" "}<div class="folder">{" "}<p class="folder-head"><span>5 items</span><span>212K in disk</span><span>188K available</span></p>{" "}<div class="folder-icons">{" "}<button type="button" class="icon small"><span set:html={bitmap('page')}></span><b>To Aunt Vera</b></button>{" "}<button type="button" class="icon small"><span set:html={bitmap('page')}></span><b>Garden plan</b></button>{" "}<button type="button" class="icon small"><span set:html={bitmap('sheet')}></span><b>Seed budget</b></button>{" "}<button type="button" class="icon small"><span set:html={bitmap('folder')}></span><b>Recipes</b></button>{" "}<button type="button" class="icon small"><span set:html={bitmap('page')}></span><b>Complaint</b></button>{" "}</div>{" "}<div class="scroll v" aria-hidden="true"><i class="up"></i><i class="track"></i><i class="down"></i></div>{" "}<div class="scroll h" aria-hidden="true"><i class="left"></i><i class="track"></i><i class="right"></i></div>{" "}<i class="grow" aria-hidden="true"></i>{" "}</div>{" "}</article>{" "}<article class="win" data-name="note" style="--w: 24; --h: 19;">{" "}<header class="bar" data-own-keys tabindex="0" aria-label="Note Pad window; arrow keys move it a square">{" "}<button type="button" class="close" aria-label="Close Note Pad"></button>{" "}<h2>Note Pad</h2>{" "}</header>{" "}<div class="note">{" "}<textarea aria-label="Note Pad, page 1" spellcheck="false">Tuesday. Ribbon for the printer: the shop on Karlsgade has two left. Buy both. Ask Vera if the 400K disks from her school still work. Mine say "This disk is unreadable" in a very calm voice. Plant the leeks before the frost. The plan is in Letters. Write the complaint. Keep it short. They never read past the first line anyway.</textarea>{" "}<span class="dog-ear" aria-hidden="true">1</span>{" "}</div>{" "}</article>{" "}<article class="win" data-name="scrap" style="--w: 14; --h: 14;">{" "}<header class="bar" data-own-keys tabindex="0" aria-label="Scrapbook window; arrow keys move it a square">{" "}<button type="button" class="close" aria-label="Close Scrapbook"></button>{" "}<h2>Scrapbook</h2>{" "}</header>{" "}<figure class="scrap">{" "}<img src="/examples/images/birdie-heron.jpg" alt="A heron standing in shallow water, in one-bit dither" />{" "}<figcaption><span>3</span><span>Picture</span></figcaption>{" "}</figure>{" "}</article>{" "}<article class="win" data-name="puzzle" style="--w: 8; --h: 9;">{" "}<header class="bar" data-own-keys tabindex="0" aria-label="Puzzle window; arrow keys move it a square">{" "}<button type="button" class="close" aria-label="Close Puzzle"></button>{" "}<h2>Puzzle</h2>{" "}</header>{" "}<div class="puzzle" id="puzzle" aria-label="Fifteen puzzle: press a tile beside the gap to slide it"></div>{" "}</article>{" "}<article class="win" data-name="clock" style="--w: 10; --h: 3;">{" "}<header class="bar" data-own-keys tabindex="0" aria-label="Alarm Clock window; arrow keys move it a square">{" "}<button type="button" class="close" aria-label="Close Alarm Clock"></button>{" "}<h2>Alarm Clock</h2>{" "}</header>{" "}<p class="clock" id="clock">10:42:07 AM</p>{" "}</article>{" "}<i class="outline" id="outline" hidden></i>{" "}<svg class="filters" aria-hidden="true" width="0" height="0">{" "}<filter id="one-bit" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">{" "}<feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="grey" />{" "}<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="4" result="noise" />{" "}<feColorMatrix in="noise" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="flat" />{" "}<feComposite in="grey" in2="flat" operator="arithmetic" k1="0" k2="1.1" k3="0.7" k4="-0.42" />{" "}<feComponentTransfer>{" "}<feFuncR type="discrete" tableValues="0 1" />{" "}<feFuncG type="discrete" tableValues="0 1" />{" "}<feFuncB type="discrete" tableValues="0 1" />{" "}</feComponentTransfer>{" "}</filter>{" "}</svg>{" "}</section>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
