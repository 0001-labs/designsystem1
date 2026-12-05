      import '../../../../ds1/2-core/coSzdm-button/ds-button';
      import '../../../../ds1/2-core/coXHKd-switch/ds-switch';
      import '../../../../ds1/3-unit/cooJRV-tabs/ds-tabs';
      import '../../../../ds1/1-root/grid';
      import { startScaling } from '../../../../ds1/1-root/scaling';

      startScaling({ desktop: 'aligned' });

      /** A picture or words on the fields from `column`, `row` (counted from 1), `columns` × `rows` fields large. */
      interface Piece {
        at: [column: number, row: number, columns?: number, rows?: number];
        picture?: string;
        alt?: string;
        /** Words under the picture, on the square below its fields. */
        caption?: string;
        /** The picture runs on to the window's right edge, its foot, or both. */
        bleed?: 'right' | 'bottom' | 'both';
        title?: string;
        words?: string;
        small?: string;
        accent?: boolean;
      }
      interface Plate { name: string; columns: number; rows: number; pieces: Piece[] }

      const bird = (name: string, file: string, at: Piece['at'], caption = true): Piece =>
        ({ at, picture: `/examples/images/birdie-${file}.jpg`, alt: name, caption: caption ? name : undefined });
      const INDEX = ['Robin', 'Wren', 'Blue tit', 'Great tit', 'Goldfinch', 'Long-tailed tit', 'Blackbird', 'Starling', 'Swallow', 'Jay',
        'Woodpecker', 'Kingfisher', 'Kestrel', 'Barn owl', 'Heron', 'Crane', 'Swan', 'Mallard', 'Oystercatcher', 'Puffin'];
      const file = (name: string) => name.toLowerCase().replaceAll(' ', '-');

      const PLATES: Plate[] = [
        {
          name: 'Eight fields', columns: 4, rows: 2,
          pieces: [
            { at: [1, 1, 3, 2], picture: '/examples/images/birdie-marsh.jpg', alt: 'A grey heron by the water', caption: 'Grey heron' },
            { at: [4, 1], title: 'Grey heron', words: 'Four columns and two rows. The picture takes six of the eight fields; the words keep to one.', small: 'Pictures fill whole fields; a caption stands on the square below' },
            bird('Kingfisher', 'kingfisher', [4, 2]),
          ],
        },
        {
          name: 'Twenty fields', columns: 5, rows: 4,
          pieces: [
            { at: [1, 1, 3, 2], picture: '/examples/images/birdie-crane-wide.jpg', alt: 'Cranes over a field', caption: 'Cranes' },
            bird('Heron', 'heron', [4, 1]),
            { at: [5, 1], title: 'Wading birds', words: 'A wide picture over three columns, a square one beside it, and the words in the last.' },
            { at: [4, 2, 2, 1], small: 'Five columns, four rows', words: 'Each field is the same number of squares wide, so a row of small pictures below falls under the large one exactly.' },
            bird('Robin', 'robin', [1, 3]), bird('Wren', 'wren', [2, 3]), bird('Blue tit', 'blue-tit', [3, 3]), bird('Goldfinch', 'goldfinch', [4, 3]), bird('Great tit', 'great-tit', [5, 3]),
            { at: [1, 4, 2, 1], words: 'Garden birds, each on one field, their names in the square between the rows.' },
            bird('Swallow', 'swallow', [4, 4, 2, 1]),
          ],
        },
        {
          name: 'Thirty-six fields', columns: 6, rows: 6,
          pieces: [
            { at: [1, 1, 1, 3], title: 'By the water', words: 'Six columns, six rows. The pictures step up from left to right, each a whole number of fields high.', small: 'The lake runs on to the window’s edge' },
            bird('Swan', 'swan', [2, 4, 1, 3]),
            bird('Crane', 'crane', [3, 3, 2, 4]),
            { at: [5, 1, 2, 6], picture: '/examples/images/lake.jpg', alt: 'A still lake between hills', caption: 'The lake', bleed: 'right' },
          ],
        },
        {
          name: 'Twenty-four fields', columns: 8, rows: 3,
          pieces: [
            { at: [1, 1], accent: true, title: '20', small: 'birds on twenty-four fields' },
            ...INDEX.map((name, index) => bird(name, file(name), [((index + 1) % 8) + 1, Math.floor((index + 1) / 8) + 1])),
            { at: [8, 3], small: 'An index: one picture a field, read across and then down. Two fields stay empty.' },
          ],
        },
        {
          name: 'Bleed', columns: 6, rows: 4,
          pieces: [
            { at: [1, 1, 2, 1], title: 'The forest edge', words: 'Under Desktop aligned the window is whole squares wide, so a picture can run to its edge and still end on a square.' },
            { at: [3, 1, 4, 4], picture: '/examples/images/forest.webp', alt: 'Light through a forest', caption: 'The forest edge', bleed: 'right' },
            bird('Oystercatcher', 'oystercatcher', [1, 3, 1, 2]),
            { at: [2, 4], small: 'Six columns, four rows; the picture takes sixteen fields and the margin beyond them.' },
          ],
        },
      ];

      /** The narrowest and lowest a field may be before the plate gives up its grid and runs as a column. */
      const SQUARE = 20, MARGIN = 2, TOP = 2, MIN_WIDTH = 5, MIN_HEIGHT = 4;
      const root = document.documentElement;
      const page = document.getElementById('page')!;
      const tabs = document.getElementById('plates')!;
      let current = 0;
      try { current = Math.min(PLATES.length - 1, Math.max(0, Number(sessionStorage.getItem('ds1:field-plate')) || 0)); } catch {}

      tabs.innerHTML = PLATES.map((plate, index) => `<ds-button control="host" role="tab" aria-selected="${index === current}" ${index === current ? 'active' : ''}>${plate.name}</ds-button>`).join('');
      tabs.addEventListener('click', event => {
        const button = (event.target as HTMLElement).closest('ds-button');
        const index = [...tabs.children].indexOf(button as Element);
        if (index >= 0) show(index);
      });
      window.addEventListener('keydown', event => {
        // The tabs move between themselves with the arrows; elsewhere on the page the arrows turn the plates.
        if (event.metaKey || event.ctrlKey || event.altKey || (event.target as HTMLElement).closest?.('input, textarea, ds-tabs')) return;
        if (event.key === 'ArrowRight') show((current + 1) % PLATES.length);
        if (event.key === 'ArrowLeft') show((current + PLATES.length - 1) % PLATES.length);
      });

      function show(index: number) {
        current = index;
        try { sessionStorage.setItem('ds1:field-plate', String(index)); } catch {}
        [...tabs.children].forEach((button, at) => { button.toggleAttribute('active', at === index); button.setAttribute('aria-selected', String(at === index)); });
        build();
      }

      /** The window in squares: whole under Desktop aligned; on a phone, its fourteen. */
      function squares() {
        const style = getComputedStyle(root);
        const unit = SQUARE * (Number(style.getPropertyValue('--ds-sf')) || 1);
        const across = Number(style.getPropertyValue('--ds-grid-columns')) || Math.floor(root.clientWidth / unit);
        const down = Number(style.getPropertyValue('--ds-grid-rows')) || Math.floor(root.clientHeight / unit);
        return { across, down };
      }

      const escape = (text: string) => text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

      function piece(item: Piece) {
        const [column, row, columns = 1, rows = 1] = item.at;
        const place = `grid-area: ${row} / ${column} / span ${rows} / span ${columns}`;
        const bleed = item.bleed ? ` data-bleed="${item.bleed}"` : '';
        if (item.picture) {
          const caption = item.caption ? `<figcaption>${escape(item.caption)}</figcaption>` : '';
          return `<figure class="piece picture${item.caption ? ' captioned' : ''}" style="${place}"${bleed}><img src="${item.picture}" alt="${escape(item.alt ?? '')}" decoding="async">${caption}</figure>`;
        }
        const title = item.title ? `<h2>${escape(item.title)}</h2>` : '';
        const words = item.words ? `<p>${escape(item.words)}</p>` : '';
        const small = item.small ? `<p class="small">${escape(item.small)}</p>` : '';
        return `<div class="piece words${item.accent ? ' accent' : ''}" style="${place}">${title}${words}${small}</div>`;
      }

      /** Puts the plate's pieces on the page, once a plate: a resize only measures the fields again. */
      function build() {
        const plate = PLATES[current];
        page.dataset.plate = String(current);
        const fields = Array.from({ length: plate.columns * plate.rows }, () => '<i></i>').join('');
        page.innerHTML = `<div class="fields" aria-hidden="true">${fields}</div><div class="plate">${plate.pieces.map(piece).join('')}</div>`;
        draw();
      }

      function draw() {
        const plate = PLATES[current];
        const { across, down } = squares();
        // Fields of whole squares, one square between them; what is over goes to the right and bottom margins.
        const width = Math.max(1, Math.floor((across - 2 * MARGIN - (plate.columns - 1)) / plate.columns));
        const height = Math.max(1, Math.floor((down - TOP - MARGIN - (plate.rows - 1)) / plate.rows));
        // A phone, or a window too small for this plate's fields, runs the pieces as one column.
        const phone = root.hasAttribute('data-mobile') || width < MIN_WIDTH || height < MIN_HEIGHT;
        document.body.toggleAttribute('data-flow', phone);
        const right = across - MARGIN - plate.columns * width - (plate.columns - 1);
        const bottom = down - TOP - plate.rows * height - (plate.rows - 1);
        Object.entries({ '--columns': plate.columns, '--rows': plate.rows, '--field-w': width, '--field-h': height, '--right': right, '--bottom': bottom })
          .forEach(([name, value]) => page.style.setProperty(name, String(value)));
        // The bar's switches end where the fields do.
        document.body.style.setProperty('--right-margin', String(phone ? 1 : right));
        page.toggleAttribute('data-phone', phone);
        document.getElementById('size')!.textContent = phone ? 'Too small for this grid: one column' : `${plate.columns} × ${plate.rows} fields of ${width} × ${height} squares`;
      }

      const toggle = (id: string, act: (on: boolean) => void) => {
        const button = document.getElementById(id) as HTMLButtonElement;
        button.addEventListener('click', () => { const on = button.getAttribute('aria-checked') !== 'true'; button.setAttribute('aria-checked', String(on)); act(on); });
      };
      toggle('fields', on => root.toggleAttribute('data-show-fields', on));
      toggle('grid', () => window.dispatchEvent(new CustomEvent('design-system-toggle-grid')));
      window.addEventListener('design-system-grid-changed', event => {
        document.getElementById('grid')!.setAttribute('aria-checked', String((event as CustomEvent<{ visible: boolean }>).detail.visible));
      });
      window.addEventListener('resize', () => requestAnimationFrame(draw));
      build();
