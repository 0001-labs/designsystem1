import type { LayoutExample } from './layout-examples';
import { library } from './library-example-parts';
import { copy, heading, lead, photo, status, templateStyle, text } from './template-parts';

const step = (file: string, alt: string, name: string, words: string) =>
  `<article class="t-tight">${photo(file, alt, '3 / 2')}<div class="agency-pair">${text(name, 'strong role="heading" aria-level="3"')}${copy(words)}</div></article>`;
const service = (name: string, words: string, handed: string) =>
  `<article class="t-stack">${heading(name, 3)}${copy(words)}<div class="agency-pair">${text('You get', 'strong')}${copy(handed)}</div></article>`;

export const STUDIO_EXAMPLE: LayoutExample = {
  name: 'Design studio', use: 'A design studio in the Atelier library: one large promise, the work in four steps from paper to wall, and a short form to start a project.', height: 900,
  library: library('atelier'),
  html: `${templateStyle}<style>
.agency-title { --ds-display-text-size:80px; max-width:calc(36 * var(--ds-unit)); line-height:calc(4 * var(--ds-unit)); }
.agency-pair { display:grid; grid-template-columns:minmax(0,1fr); }
.agency-steps { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:calc(2 * var(--ds-unit)); }
@container (width < 40lh) {
 .agency-title { --ds-display-text-size:40px; max-width:calc(16 * var(--ds-unit)); line-height:calc(2 * var(--ds-unit)); }
}
@container (width < 30lh) { .agency-steps { grid-template-columns:minmax(0,1fr); } }
</style><ds-page layout="column" measure="56" data-ds-surface>
<div slot="header" class="t-between">${text('Mørk &amp; Lund', 'strong')}<div class="t-row"><ds-button href="#work">Work</ds-button><ds-button href="#services">Services</ds-button><ds-button href="#studio">Studio</ds-button></div></div>
<div class="t">
  <section class="t-section">
    <div class="t-stack">${text('We draw it first. Then we build it.', 'size="display" class="agency-title" wrap role="heading" aria-level="1"')}${lead('Websites, identities and print, designed and made by the same two people in Copenhagen.')}<div><ds-button primary href="#contact">Start a project</ds-button></div></div>
    ${photo('atelier-hero.jpg', 'A hand drawing on a tablet that lies across an open book of photographs and icons', '16 / 9', 'loading="eager"')}
  </section>
  <section id="work" class="t-section">
    ${heading('From paper to wall')}
    <div class="agency-steps">
      ${step('atelier-quote-partners.jpg', 'A hand sketching small screens on paper with an orange pencil', 'Sketch', 'We draw the pages by hand until their order is right.')}
      ${step('atelier-quote-health.jpg', 'A hand drawing page layouts on a tablet', 'Lay out', 'The sketches become pages with your own words in them.')}
      ${step('atelier-swatches.jpg', 'Colour charts and swatches around a tablet with colour studies', 'Colour', 'We choose colours from printed charts as well as the screen.')}
      ${step('atelier-wall.jpg', 'A hand pinning a printed screen to a whiteboard', 'Review', 'Every page goes on the wall, and we walk through it with you.')}
    </div>
  </section>
  <section id="services" class="t-section">
    ${heading('Three things we make')}
    <div class="t-columns">
      ${service('Websites', 'We design the pages and write the code.', 'The finished site, its source and a morning learning to edit it.')}
      ${service('Identities', 'We draw the mark and choose its type and colours.', 'Files for screen and print, and a short guide to using them.')}
      ${service('Print', 'We set posters, books and packaging.', 'Files ready for the printer and a paper proof you have approved.')}
    </div>
  </section>
  <section id="studio" class="t-split">
    <div class="t-stack">${heading('Two people, one long table')}${copy('You talk to the people who do the work. Nobody passes your message on, and nothing is lost on the way.')}${copy('We take one large job at a time, so you always know what we are working on.')}</div>
    ${photo('atelier-studio.jpg', 'A laptop on a long table by tall windows, beside a large plant', '3 / 2')}
  </section>
  <section id="contact" class="t-split">
    <div class="t-stack">${heading('What are you making?')}${copy('A few lines are enough. Tell us what it is, who it is for and when you need it.')}<div><ds-button href="mailto:hello@morklund.example">hello@morklund.example</ds-button></div></div>
    <form id="studio-form" class="t-stack" novalidate>
      <ds-input id="studio-name" variant="field" name="name" label="Name" autocomplete="name"></ds-input>
      <ds-input id="studio-email" variant="field" name="email" type="email" label="Email" autocomplete="email"></ds-input>
      <ds-input id="studio-project" variant="field" name="project" multiline rows="5" label="Your project"></ds-input>
      <div><ds-button primary type="submit">Start a project</ds-button></div>
      ${status('studio-status')}
    </form>
  </section>
</div>
<ds-footer slot="footer" class="t-edge t-foot" brand="Mørk &amp; Lund" href="#work" tagline="A design studio in Copenhagen" literal year="2026" preferences="theme" columns='[{"heading":"Studio","links":[{"label":"Work","href":"#work"},{"label":"Services","href":"#services"},{"label":"Studio","href":"#studio"}]},{"heading":"Contact","links":[{"label":"hello@morklund.example","href":"mailto:hello@morklund.example"}]}]'></ds-footer>
</ds-page>`,
  script: `const answer = document.querySelector('#studio-status');
document.querySelector('#studio-form').addEventListener('submit', event => {
 event.preventDefault();
 const read = id => (document.querySelector(id).value || '').trim();
 const ask = (id, words) => { answer.textContent = words; document.querySelector(id).focus(); };
 if (!read('#studio-name')) return ask('#studio-name', 'Add your name.');
 if (!/^\\S+@\\S+\\.\\S+$/.test(read('#studio-email'))) return ask('#studio-email', 'Add an email address we can reply to.');
 if (!read('#studio-project')) return ask('#studio-project', 'Add a line about the project.');
 answer.textContent = 'Thank you, ' + read('#studio-name') + '. Your project is ready but has not been sent.';
});`,
};
