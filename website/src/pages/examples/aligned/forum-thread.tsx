/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';
import AlignedStudy from '../../../layouts/AlignedStudy';
interface Post {
  id: string; user: string; rank: string; pips: number; avatar?: string; posts: string; joined: string; from: string;
  when: string; body: string; sig?: string; mod?: boolean; edited?: string; online?: boolean;
}

const files = assets(import.meta.url, { styles: ["./forum-thread.css"], scripts: ["./forum-thread.client.ts"] });

export default async function ForumThread(ctx: Ctx<any>) {
  ctx.use(files);
  const posts: Post[] = [
    {
      id: 'p5402', user: 'heron_of_the_A38', rank: 'Standing Water Elder', pips: 5, avatar: '/examples/images/birdie-heron.jpg', posts: '4,812', joined: 'Mar 2004', from: 'Abbotsbury, mostly', when: 'Thu 12 Nov 2026, 07:41', online: true,
      body: `<p>With respect, the Co-op puddle is a car park puddle. It forms on tarmac, it drains in a day and it has had a shopping trolley in it since August.</p><p>A real puddle needs a clay bottom and a pothole with a history. I give you, again, the layby on the B3157 after Abbotsbury: three weeks of standing water after any proper rain, and at dawn it holds the whole of St Catherine's chapel upside down.</p>`,
      sig: 'Depth is not everything. But it is most things.',
    },
    {
      id: 'p5403', user: 'MrsWellington', rank: 'Splash Marshal', pips: 4, avatar: '/examples/images/birdie-mallard.jpg', posts: '2,209', joined: 'Oct 2007', from: 'Bridport', when: 'Thu 12 Nov 2026, 08:03',
      body: `<blockquote><cite>heron_of_the_A38 wrote:</cite><p>A real puddle needs a clay bottom and a pothole with a history.</p></blockquote><p>Gatekeeping, as ever. A puddle is a puddle the moment a child wants to jump in it.</p><p>Three generations of my family have jumped in the Co-op puddle and it has never once come over the top of a welly, which is the only test that matters. Your layby needs waders and a lay-by permit.</p>`,
      sig: 'Wellies by the door since 1983. Ask me about the Gaol Lane incident (don\'t).',
    },
    {
      id: 'p5404', user: 'Wren', rank: 'Moderator', pips: 6, avatar: '/examples/images/birdie-wren.jpg', posts: '9,330', joined: 'Jan 2003', from: 'The bottom of the garden', when: 'Thu 12 Nov 2026, 08:15', mod: true, online: true,
      body: `<p>A friendly reminder: this is the third thread this year to reach 270 posts on this question. Keep it civil, please.</p><p>And no more photographs of the Abbotsbury layby taken through a car windscreen. We can all see the wipers. Thread stays open.</p>`,
    },
    {
      id: 'p5405', user: 'kingfisher_dave', rank: 'Puddle Surveyor', pips: 4, avatar: '/examples/images/birdie-kingfisher.jpg', posts: '1,377', joined: 'Jun 2011', from: 'Weymouth', when: 'Thu 12 Nov 2026, 09:27',
      body: `<p>Measurements, since nobody else ever brings any.</p><pre><code>             across   deepest   lasted\nCo-op          2.3 m     4 cm     26 h\nB3157 layby    6.1 m    11 cm     19 d</code></pre><p>Across times depth times days, the layby wins by a factor of about 700. I timed the Co-op one myself on 3 October, from a bench, with a flask.</p>`,
      sig: 'Puddle Index v2.1. Ask me about the formula. Actually, I will tell you anyway.',
    },
    {
      id: 'p5406', user: 'damp_newcomer', rank: 'Damp Newcomer', pips: 1, posts: '1', joined: 'Nov 2026', from: '', when: 'Thu 12 Nov 2026, 10:12',
      body: `<p>long time reader, first post. you are all forgetting the one at the bottom of Gaol Lane, which has had tadpoles in it every spring since 2019.</p><p>it is not a puddle any more. it is a habitat. i rest my case</p>`,
    },
    {
      id: 'p5407', user: 'heron_of_the_A38', rank: 'Standing Water Elder', pips: 5, avatar: '/examples/images/birdie-heron.jpg', posts: '4,813', joined: 'Mar 2004', from: 'Abbotsbury, mostly', when: 'Thu 12 Nov 2026, 10:40', online: true,
      body: `<blockquote><cite>kingfisher_dave wrote:</cite><blockquote><cite>MrsWellington wrote:</cite><p>never once come over the top of a welly</p></blockquote><p>Across times depth times days, the layby wins by a factor of about 700.</p></blockquote><p>Thank you, Dave. Finally, some rigour in this place.</p><p>And welcome, damp_newcomer. Gaol Lane is a pond. There is a separate board for ponds. We do not speak of it.</p>`,
      sig: 'Depth is not everything. But it is most things.',
    },
    {
      id: 'p5408', user: 'MrsWellington', rank: 'Splash Marshal', pips: 4, avatar: '/examples/images/birdie-mallard.jpg', posts: '2,210', joined: 'Oct 2007', from: 'Bridport', when: 'Thu 12 Nov 2026, 11:02', edited: 'Last edited by MrsWellington on Thu 12 Nov 2026, 11:09, edited 2 times in total.',
      body: `<p>Dave's formula has no term for joy.</p>`,
      sig: 'Wellies by the door since 1983. Ask me about the Gaol Lane incident (don\'t).',
    },
  ];
  const pages = ['1', '2', '3', '4', '5', '…', '14'];
  return <><AlignedStudy slug="forum-thread" theme="light" scroll>{" "}<main class="stage forum">{" "}<div class="pb-wrap">{" "}<header class="pb-banner">{" "}<a href="#top" class="pb-logo" aria-label="Puddleboard, board index">{" "}<span class="pb-word">Puddleboard</span>{" "}<span class="pb-reflection" aria-hidden="true">Puddleboard</span>{" "}<svg width="0" height="0" aria-hidden="true" style="position: absolute"><filter id="pb-ripple"><feTurbulence type="fractalNoise" baseFrequency="0.01 0.35" numOctaves="1" seed="3" /><feDisplacementMap in="SourceGraphic" scale="5" /></filter></svg>{" "}</a>{" "}<p class="pb-tag">The forum for people who look down. Since 2003, over 41,000 posts about water that stays where it is.</p>{" "}<form class="pb-search" role="search" onsubmit="return false">{" "}<label for="pb-q" class="pb-sr">Search the board</label>{" "}<input id="pb-q" type="search" placeholder="Search…" />{" "}<button type="submit">Go</button>{" "}</form>{" "}</header>{" "}<nav class="pb-bar" aria-label="Board">{" "}<ul>{" "}<li><a href="#top">Board index</a></li>{" "}<li><a href="#top">FAQ</a></li>{" "}<li><a href="#top">Members</a></li>{" "}<li><a href="#top">The Puddle of the Month</a></li>{" "}</ul>{" "}<ul>{" "}<li><a href="#top">Register</a></li>{" "}<li><a href="#top">Log in</a></li>{" "}</ul>{" "}</nav>{" "}<p class="pb-crumbs"><a href="#top">Board index</a> <span aria-hidden="true">»</span> <a href="#top">Outdoors</a> <span aria-hidden="true">»</span> <a href="#top">Puddles, potholes and standing water</a></p>{" "}<h1 class="pb-title" id="top">The best puddle in Britain is outside the Co-op on Fore Street, Bridport. Discuss.</h1>{" "}<div class="pb-tools">{" "}<a href="#pb-reply" class="pb-button">Post a reply</a>{" "}<span class="pb-meta">271 posts, page 3 of 14</span>{" "}<nav class="pb-pages" aria-label="Pages">{" "}{pages.map(p => p === '…' ? <span class="pb-gap">…</span> : <a href="#top" aria-current={p === '3' ? 'page' : undefined}>{p}</a>)}{" "}<a href="#top" class="pb-next">Next</a>{" "}</nav>{" "}</div>{" "}<div class="pb-posts">{" "}{posts.map((post, index) => (
          <article class:list={['pb-post', index % 2 ? 'pb-alt' : '', post.mod && 'pb-mod']} id={post.id}>{" "}<aside class="pb-card">{" "}<p class="pb-user"><a href={`#${post.id}`}>{post.user}</a>{post.online && <span class="pb-online" title="Online now"><span class="pb-sr">online now</span></span>}</p>{" "}<p class="pb-rank">{post.rank}</p>{" "}<p class="pb-pips" aria-label={`${post.pips} drops of six`}>{Array.from({ length: 6 }, (_, i) => <i class:list={[i < post.pips && 'on']}></i>)}</p>{" "}{post.avatar ? <img class="pb-avatar" src={post.avatar} alt="" width="80" height="80" loading="lazy" /> : <span class="pb-avatar pb-none" aria-hidden="true"></span>}{" "}<dl>{" "}<div><dt>Posts</dt><dd>{post.posts}</dd></div>{" "}<div><dt>Joined</dt><dd>{post.joined}</dd></div>{" "}{post.from && <div><dt>From</dt><dd>{post.from}</dd></div>}{" "}</dl>{" "}</aside>{" "}<div class="pb-body">{" "}<header>{" "}<h2><a href={`#${post.id}`}>Re: The best puddle in Britain is outside the Co-op…</a></h2>{" "}<p>by <b>{post.user}</b> on {post.when}</p>{" "}<span class="pb-quote-btn">Quote</span>{" "}</header>{" "}<div class="pb-content" set:html={post.body} />{" "}{post.edited && <p class="pb-edited">{post.edited}</p>}{" "}{post.sig && <p class="pb-sig">{post.sig}</p>}{" "}</div>{" "}</article>
        ))}{" "}</div>{" "}<div class="pb-tools">{" "}<a href="#pb-reply" class="pb-button">Post a reply</a>{" "}<span class="pb-meta">271 posts, page 3 of 14</span>{" "}<nav class="pb-pages" aria-label="Pages, again">{" "}{pages.map(p => p === '…' ? <span class="pb-gap">…</span> : <a href="#top" aria-current={p === '3' ? 'page' : undefined}>{p}</a>)}{" "}<a href="#top" class="pb-next">Next</a>{" "}</nav>{" "}</div>{" "}<form class="pb-reply" id="pb-reply" onsubmit="return false">{" "}<h2>Quick reply</h2>{" "}<label for="pb-text" class="pb-sr">Your reply</label>{" "}<textarea id="pb-text" rows="4" placeholder="Log in to say which puddle is best. Be kind; Wren is watching."></textarea>{" "}<button type="submit" disabled>Submit reply</button>{" "}</form>{" "}<section class="pb-online-box">{" "}<h2>Who is online</h2>{" "}<p>In total there are 44 users online: 3 registered and 41 guests, most of them from a search for “is it legal to fill in a pothole yourself”.</p>{" "}<p>Browsing this topic: <b>heron_of_the_A38</b>, <b class="pb-modname">Wren</b> and 41 guests.</p>{" "}</section>{" "}<footer class="pb-foot">Driftwood BB 2.0.23. The board is run by volunteers and one very old server in a damp cupboard.</footer>{" "}</div>{" "}</main>{" "}</AlignedStudy>{" "}</>;
}
