/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';

const files = assets(import.meta.url, { styles: ["./web-portal.css"] });

export default async function WebPortal(ctx: Ctx<any>) {
  ctx.use(files);
  const bird = [
    '............',
    '##........##',
    '.##......##.',
    '..###..###..',
    '...######...',
    '....####....',
    '.....##.....',
    '......#.....',
  ];
  const pixels = bird.flatMap((row, y) => [...row].map((c, x) => (c === '#' ? { x, y } : null)).filter(Boolean)) as { x: number; y: number }[];
  const directory = [
    ['Arts & Humanities', 'Photography, Literature, Museums'],
    ['Business & Economy', 'Companies, Jobs, Investing'],
    ['Computers & Internet', 'Software, Modems, HTML'],
    ['Education', 'Universities, K-12, Libraries'],
    ['Entertainment', 'Movies, Music, Humor, Cool Links'],
    ['Government', 'Elections, Military, Law'],
    ['Health', 'Medicine, Fitness, Diseases'],
    ['News & Media', 'Newspapers, TV, Daily Headlines'],
    ['Recreation & Sports', 'Birdwatching, Travel, Outdoors'],
    ['Reference', 'Dictionaries, Phone Numbers, Maps'],
    ['Regional', 'Countries, States, Cities'],
    ['Science', 'Astronomy, Biology, Engineering'],
    ['Social Science', 'History, Languages, Archaeology'],
    ['Society & Culture', 'People, Religion, Food & Drink'],
  ];
  const visited = new Set(['Computers & Internet', 'Recreation & Sports']);
  const weather = [
    ['Seattle', 'Rain', '52', '44'],
    ['Chicago', 'Wind', '41', '30'],
    ['Atlanta', 'Sunny', '66', '48'],
    ['Boston', 'Fog', '49', '40'],
  ];
  const stocks = [
    ['DOW', '7,694.66', '+44.82', true],
    ['NASDAQ', '1,594.40', '-6.13', false],
    ['KSTL', '31 1/4', '+2 3/8', true],
    ['MODM', '12 7/8', '-1/2', false],
    ['PXLW', '48 1/2', '+3/4', true],
    ['DSKT', '9 1/8', '-1 1/16', false],
  ] as const;
  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const news = [
    ['Comet Hale-Bopp photos: the best of the spring, in one gallery', false],
    ['How to build your first home page in an afternoon', true],
    ['Chess: man and machine to meet again in a rematch next year', false],
    ['Holiday shopping goes online: is your credit card safe?', false],
    ['Kestrel Chat now holds 2,000 people in one room', false],
    ['Weather: first snow of the season expected in the Rockies', false],
    ['Movies: the ship that could not sink is coming in December', false],
    ['Are you Y2K ready? Ten questions to ask your bank', false],
    ['Tamagotchi owners form support groups online', false],
    ['The best free fonts for your home page, reviewed', false],
  ] as const;
  return <><AlignedStudy slug="web-portal" theme="light">{" "}<main class="stage portal">{" "}<a class="logo" href="#top" aria-label="Kestrel! home">{" "}<svg viewBox="0 0 12 8" aria-hidden="true" shape-rendering="crispEdges">{pixels.map(p => <rect x={p.x} y={p.y} width="1" height="1" />)}</svg>{" "}<span>Kestrel!</span>{" "}</a>{" "}<p class="tagline">Your home on the World Wide Web</p>{" "}<form class="search" role="search" onsubmit="return false">{" "}<label for="q">Search</label>{" "}<input id="q" name="q" type="text" value="" placeholder="" autocomplete="off" />{" "}<select aria-label="Where to search"><option>the Web</option><option>Usenet</option><option>Kestrel Directory</option><option>E-mail addresses</option></select>{" "}<button type="submit">Search</button>{" "}<p class="search-links"><a href="#advanced">advanced search</a> | <a href="#options">options</a> | <a class="visited" href="#help">help</a></p>{" "}</form>{" "}<nav class="bar" aria-label="Kestrel services">{" "}{['Mail', 'Chat', 'Personals', 'Shopping', 'Maps', 'People Search', 'Stock Quotes', 'Yellow Pages', 'Free Home Pages'].map(s => <a href={'#' + s.toLowerCase().replace(/ /g, '-')}>{s}</a>)}{" "}</nav>{" "}<a class="ad" href="#cybermall">{" "}<span class="ad-big">CyberMall ’97</span>{" "}<span class="ad-small">300 stores, secure mode</span>{" "}<span class="ad-button">CLICK HERE!</span>{" "}</a>{" "}<section class="panel weather">{" "}<h2>Weather</h2>{" "}<table>{" "}{weather.map(([city, sky, hi, lo]) => <tr><td><a href={'#' + city}>{city}</a></td><td>{sky}</td><td class="num">{hi}°</td><td class="num lo">{lo}°</td></tr>)}{" "}</table>{" "}<p class="more"><a href="#weather">Enter your ZIP code</a></p>{" "}</section>{" "}<section class="panel stocks">{" "}<h2>Stock Quotes</h2>{" "}<table>{" "}{stocks.map(([sym, price, change, up]) => <tr><td><a href={'#' + sym}>{sym}</a></td><td class="num">{price}</td><td class:list={['num', up ? 'up' : 'down']}>{up ? '▲' : '▼'} {change}</td></tr>)}{" "}</table>{" "}<p class="more">Delayed 20 minutes. <a href="#portfolio">My portfolio</a></p>{" "}</section>{" "}<section class="panel stars">{" "}<h2>Horoscopes</h2>{" "}<ul class="signs">{signs.map(sign => <li><a href={'#' + sign} class:list={{ visited: sign === 'Scorpio' }}>{sign}</a></li>)}</ul>{" "}<p class="today"><b>Scorpio</b> (Oct 24 – Nov 21): A letter you have been waiting for arrives. Answer it in your best handwriting, then save a copy to floppy.</p>{" "}</section>{" "}<section class="panel dir">{" "}<h2>Kestrel Directory <span>26,481 sites and counting</span></h2>{" "}<ul>{" "}{directory.map(([cat, subs]) => <li><a href={'#' + cat} class:list={['cat', { visited: visited.has(cat) }]}>{cat}</a><span>{subs.split(', ').map((s, i) => <>{i ? ', ' : ''}<a href={'#' + s}>{s}</a></>)}{cat === 'Recreation & Sports' && <b class="new">NEW!</b>}</span></li>)}{" "}</ul>{" "}</section>{" "}<section class="panel news">{" "}<h2>In the News <span>Friday, November 14, 1997</span></h2>{" "}<ul>{news.map(([line, seen]) => <li><a href="#news" class:list={{ visited: seen }}>{line}</a></li>)}</ul>{" "}</section>{" "}<section class="panel mail">{" "}<h2>Free E-mail!</h2>{" "}<p>Get your own address at kestrel.net. Read it from any computer, anywhere.</p>{" "}<div class="mail-row"><input type="text" aria-label="Choose a name" value="birdfan97" /><span>@kestrel.net</span></div>{" "}<button type="button">Sign me up!</button>{" "}</section>{" "}<section class="panel ring">{" "}<p class="ring-name">The Birdwatchers’ Web Ring</p>{" "}<p class="ring-links"><a href="#prev">&lt;&lt; Prev</a> <a href="#random">Random</a> <a href="#list">List sites</a> <a href="#next">Next &gt;&gt;</a></p>{" "}</section>{" "}<div class="construction"><span>This corner is under construction. Come back soon!</span></div>{" "}<section class="panel poll">{" "}<h2>Kestrel Poll</h2>{" "}<fieldset>{" "}<legend>What speed is your modem?</legend>{" "}{['14.4K', '28.8K', '33.6K', '56K, lucky me'].map((label, i) => <label><input type="radio" name="modem" checked={i === 1} /> {label}</label>)}{" "}</fieldset>{" "}<p class="poll-row"><button type="button">Vote</button><a href="#results">View results</a></p>{" "}</section>{" "}<section class="counter">{" "}<p>You are visitor number</p>{" "}<span class="digits" aria-label="00481937">{[...'00481937'].map(d => <span>{d}</span>)}</span>{" "}<p class="small">since March 3, 1996. <a href="#guestbook">Sign our Guestbook!</a></p>{" "}</section>{" "}<p class="foot">Copyright © 1997 Kestrel Communications, Inc. All rights reserved. Best viewed at 800 × 600 with 256 colors. <a href="#privacy">Privacy</a> | <a href="#advertise">Advertise with us</a></p>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
