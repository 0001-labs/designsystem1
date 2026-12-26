/** @jsxImportSource @0001-labs/docs-kit */
import { type Ctx } from '@0001-labs/docs-kit/jsx-runtime';
import { assets } from '@0001-labs/docs-kit';

const files = assets(import.meta.url, { scripts: ["./SocialExample.client.ts"], scoped: './SocialExample.scoped.css' });

export default async function SocialExample(ctx: Ctx<any>) {
  ctx.use(files);
  if (ctx.props.mode === 'mail') return ctx.scope(files.cid, <div class="social-example not-content" data-ds-not-prose>
    {['light','dark'].map(appearance => <ds-device-bezel edge-to-edge appearance={appearance} time="9:41" asset-base="/examples/visual-kit/" chrome-assets="/examples/visual-kit/">
      <ds-app-chrome kind="apple-mail" appearance={appearance} username="Room shop" address="hello@rooms.example" recipient="Alex" posted="9:38" subject="See you on Saturday">
        <div class="mail-example">Your room is ready from 3 pm. Pick up your key at the front desk.</div>
      </ds-app-chrome>
    </ds-device-bezel>)}
  </div>);
  if (ctx.props.mode === 'chat') return ctx.scope(files.cid, <div class="social-example not-content" data-ds-not-prose>
    {['light','dark'].map(appearance => <ds-device-bezel edge-to-edge appearance={appearance} time="9:41" network="wifi" asset-base="/examples/visual-kit/" chrome-assets="/examples/visual-kit/">
      <ds-window kind="chatgpt" appearance={appearance} label="Room bookings" prompt="Who is arriving this week?" tool="Room shop" app reply="Four rooms are booked from Thursday.">
        <iframe title={`Room shop on a phone, ${appearance}`} src="/examples/layouts/shop/" loading="lazy" style="height:360px"></iframe>
      </ds-window>
    </ds-device-bezel>)}
  </div>);
  return ctx.scope(files.cid, <><div class="social-example not-content" data-ds-not-prose>{" "}<ds-device-bezel static edge-to-edge appearance="light" network="wifi" asset-base="/examples/visual-kit/" chrome-assets="/examples/visual-kit/" role="img" aria-label="A LinkedIn message inside an iPhone">{" "}<ds-app-chrome kind="linkedin-message" appearance="light" recipient="Mette Holm" byline="Founder at Hozo" username="Sam Berg" posted="10:42" caption={"Hi Mette,\n\nI saw Hozo's new studio. We built a client portal that keeps every project, file and invoice in one place.\n\nWould a short look be useful? https://using.example/hozo\n\nSam"}></ds-app-chrome>{" "}</ds-device-bezel>{" "}<ds-device-bezel static edge-to-edge appearance="dark" network="wifi" asset-base="/examples/visual-kit/" chrome-assets="/examples/visual-kit/" role="img" aria-label="An Instagram message inside an iPhone">{" "}<ds-app-chrome kind="instagram-message" appearance="dark" recipient="Hozo Studio" byline="@hozo.studio · Instagram" posted="10:42" caption={"Hi! We love the new studio.\n\nWe made a client portal for studios like yours: https://using.example/hozo"}></ds-app-chrome>{" "}</ds-device-bezel>{" "}<ds-device-bezel static edge-to-edge appearance="light" network="wifi" asset-base="/examples/visual-kit/" chrome-assets="/examples/visual-kit/" role="img" aria-label="A Facebook message inside an iPhone">{" "}<ds-app-chrome kind="facebook-message" appearance="light" recipient="Mette Holm" byline="Hozo" posted="10:42" caption={"Hi Mette, a short question about Hozo's client portal. Would a look be useful?"}></ds-app-chrome>{" "}</ds-device-bezel>{" "}<ds-device-bezel static edge-to-edge appearance="dark" network="wifi" asset-base="/examples/visual-kit/" chrome-assets="/examples/visual-kit/" role="img" aria-label="An X post inside an iPhone">{" "}<ds-app-chrome kind="x-post" appearance="dark" username="Studio" handle="studio" verified posted="10:42 · 17 Nov 26" views="12.4K" comments="18" reposts="42" likes="310" caption={"Contact sheets are here: one screen at every width and theme in one picture, with a report of what to check. #designsystems https://example.com/contact-sheets"}></ds-app-chrome>{" "}</ds-device-bezel>{" "}</div>{" "}</>);
}
