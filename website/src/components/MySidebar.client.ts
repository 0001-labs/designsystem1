  import '../../../ds1/3-unit/ds-sidebar';
  import { openSections } from '@0001-labs/docs-kit/layout/open-sections';
  import '../../../ds1/1-root/row.css';
  import { translate } from '../../../ds1/1-root/i18n';
  import { editorChoice, editorSidebarItems, type EditorNavigation } from '../../../shared/editor-navigation';
  import { OWNER_EVENT, expectsOwner } from '../lib/owner';
  import type { SidebarItem } from '../../../ds1/3-unit/ds-sidebar';
  const navigation = document.querySelector('ds-sidebar#docs-navigation')!;
  type Entry = { label: string; href?: string; isCurrent?: boolean; entries?: Entry[] };
  const groups: Entry[] = JSON.parse(navigation.dataset.groups ?? '[]');
  let editor: EditorNavigation | null = null;
  const open = openSections('ds1-sidebar-open');
  let owner = expectsOwner();
  const path = location.pathname.replace(/\/$/, '');
  const editing = path === '/libraries/design-system-1';
  const translationKeys: Record<string, string> = {
    'Built-ins': 'builtIns', Root: 'root', Core: 'core', Unit: 'unit', Page: 'page',
    Introduction: 'introduction', 'Manual Setup': 'manualSetup', Theming: 'theming', 'Mobile Detection': 'mobileDetection',
    Styling: 'styling', Fonts: 'fonts', Button: 'button', Text: 'text', Link: 'link', Icon: 'icon', Tooltip: 'tooltip',
    Navigation: 'navigation', List: 'list', Panel: 'panel', Card: 'card', Layout: 'layout', Grid: 'grid',
  };
  function label(text: string): string {
    const key = translationKeys[text] ?? text;
    const translated = translate(key);
    return translated === key ? text : translated;
  }

  const overviewPaths: Record<string, string> = {
    Root: '/1-root/overview/', Core: '/2-core/overview/',
    Unit: '/3-unit/overview/', Page: '/4-page/overview/',
    Icon: '/2-core/icon/',
  };
  const hrefOf = (entry: Entry) => entry.href ?? (entry.entries ? overviewPaths[entry.label] : undefined);
  const idOf = (entry: Entry, index: number, parent: string) => hrefOf(entry) ?? `${parent}/group-${index}`;
  const isCurrent = (entry: Entry) => { const href = hrefOf(entry); return href ? path === href.replace(/\/$/, "") : entry.isCurrent === true; };
  function showCurrent(entries: Entry[], parent = ''): boolean {
    return entries.reduce((found, entry, index) => {
      const id = idOf(entry, index, parent);
      const holds = (entry.entries ? showCurrent(entry.entries, id) : false) || isCurrent(entry);
      if (holds && entry.entries) open.show(id);
      return found || holds;
    }, false);
  }
  function rows(entries: Entry[], depth = 0, parent = ''): SidebarItem[] {
    return entries.flatMap((entry, index) => {
      const href = hrefOf(entry);
      const id = idOf(entry, index, parent);
      const item: SidebarItem = { id, label: label(entry.label), depth, href, current: isCurrent(entry) };
      if (depth === 0 && index === 0) item.afterSlot = "intro-gap";
      if (!entry.entries) return [item];
      item.expanded = open.has(id);
      const section = [item, ...(item.expanded ? rows(entry.entries, depth + 1, id) : [])];
      if (depth === 0 && entry.label === 'Extensions') section[section.length - 1].afterSlot = "play-gap";
      return section;
    });
  }
  for (const slot of editing ? ["shell-gap"] : ["intro-gap", "play-gap"]) {
    const gap = document.createElement('div');
    gap.slot = slot;
    gap.className = editing ? 'sidebar-gap' : 'docs-gap';
    gap.setAttribute('aria-hidden', 'true');
    navigation.append(gap);
  }
  function editorItems(): SidebarItem[] {
    if (!editor) return [];
    const { components, views } = editorSidebarItems(editor, location.pathname);
    return [...components.map((item, index) => index === components.length - 1 ? { ...item, afterSlot: "shell-gap" } : item), ...views];
  }
  function renderNavigation() {
    navigation.label = editing ? 'Design system 1 components' : 'Documentation';
    navigation.empty = editing ? '' : 'No items';
    if (editing) { navigation.items = editorItems(); return; }
    navigation.items = owner ? [...rows(groups), { id: 'system', label: 'Dash', href: 'https://dash.designsystem1.com/' }] : rows(groups);
  }
  showCurrent(groups);
  renderNavigation();
  window.addEventListener('ds1-editor-navigation', event => {
    editor = (event as CustomEvent).detail.editor;
    renderNavigation();
  });
  navigation.addEventListener('sidebar-activate', event => {
    const id = (event as CustomEvent).detail.id;
    const choice = editor ? editorChoice(id) : null;
    if (choice) {
      const frame = document.querySelector<HTMLIFrameElement>('#library-app');
      if (!frame?.contentWindow) return;
      event.preventDefault();
      frame.contentWindow.postMessage({ type: 'ds1:editor-open', ...choice }, location.origin);
    }
  });
  window.addEventListener("hashchange", () => { renderNavigation(); });
  window.addEventListener(OWNER_EVENT, event => {
    owner = (event as CustomEvent<{ owner: boolean }>).detail.owner;
    renderNavigation();
  });
  window.addEventListener("translations-ready", () => { renderNavigation(); });
  window.addEventListener("language-changed", () => { renderNavigation(); });
  navigation.addEventListener('sidebar-toggle', event => {
    const { id, expanded } = (event as CustomEvent).detail;
    open.set(id, expanded);
    renderNavigation();
    navigation.updateComplete.then(() => navigation.focusItem(id));
  });
