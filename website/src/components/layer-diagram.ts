export type DiagramEntry = { name: string; href: string; tag?: string };
export type DiagramLayer = DiagramEntry & { color: string; summary: string; entries: readonly DiagramEntry[] };

const escape = (value: string) => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]!));

export function renderLayerDiagram(layers: readonly DiagramLayer[], label: string) {
  return `<div class="layer-diagram-frame not-content" data-ds-not-prose>
    <div class="layer-diagram" role="group" aria-label="${escape(label)}">
      ${layers.map((layer, index) => `<div class="layer-group" data-color="${escape(layer.color)}">
        <p class="layer-name"><a class="ds-link" href="${escape(layer.href)}">${escape(layer.name)}</a>
          ${index < layers.length - 1 ? '<span class="layer-arrow" aria-hidden="true"><svg class="layer-arrow-head" viewBox="-0.17 -0.12 0.17 0.24"><polyline points="-0.164,-0.115 0,0 -0.164,0.115"/></svg></span>' : ''}
        </p>
        <p class="layer-summary">${escape(layer.summary)}</p>
        <ul>${layer.entries.map(entry => `<li><a href="${escape(entry.href)}"><span class="layer-text">
          <span class="layer-word">${escape(entry.name)}</span>${entry.tag ? `<span class="layer-tag">${escape(entry.tag.startsWith('ds-') ? `<${entry.tag}>` : entry.tag)}</span>` : ''}
        </span></a></li>`).join('')}</ul>
      </div>`).join('')}
    </div>
  </div>`;
}
