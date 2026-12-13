import '../../../ds1/3-unit/ds-sidebar';
import { editorSidebarItems, editorChoice, editorSearch, readEditorNavigation, readEditorView } from '../../../shared/editor-navigation';
const frame = document.querySelector<HTMLIFrameElement>('#library-app');
if (frame) {
  const base = frame.dataset.mode === 'base';
  const navigation = document.querySelector<HTMLElementTagNameMap['ds-sidebar']>('ds-sidebar#docs-navigation');
  navigation?.addEventListener('sidebar-activate', event => {
    const choice = editorChoice((event as CustomEvent).detail.id);
    if (!choice) return;
    event.preventDefault();
    frame.contentWindow?.postMessage({ type: 'ds1:editor-open', ...choice }, location.origin);
  });
  const query = new URLSearchParams(location.search);
  let destination = frame.dataset.src!;
  if (base && (query.get('view') || query.get('component'))) destination += `&${editorSearch(query.get('component'), readEditorView(query.get('view')))}`;
  if (frame.contentWindow) frame.contentWindow.location.replace(destination);
  else frame.src = destination;
  const sendTheme = () => {
    const root = document.documentElement;
    const theme = root.classList.contains('dark-theme') ? 'dark'
      : root.classList.contains('light-theme') ? 'light'
      : root.dataset.theme === 'light' ? 'light' : 'dark';
    frame.contentWindow?.postMessage({ type: 'ds1:docs-theme', theme }, window.location.origin);
  };
  frame.addEventListener('load', () => {
    sendTheme();
    if (base) frame.contentWindow?.postMessage({ type: 'ds1:editor-navigation-request' }, location.origin);
  });
  window.addEventListener('message', (event) => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'ds1:docs-ready') { sendTheme(); return; }
    if (!base || event.data?.type !== 'ds1:editor-navigation') return;
    const editor = readEditorNavigation(event.data);
    if (!editor) return;
    const search = editorSearch(editor.view ? null : editor.component, editor.view);
    const address = !editor.view && editor.component === editor.components[0]?.id ? location.pathname : `${location.pathname}?${search}`;
    if (`${location.pathname}${location.search}` !== address) history.replaceState({}, '', address);
    if (navigation) {
      const { components, views } = editorSidebarItems(editor, location.pathname);
      navigation.items = [...components, ...views];
    }
  });
  window.addEventListener('theme-changed', sendTheme);
  new MutationObserver(sendTheme).observe(document.documentElement, {
    attributes: true, attributeFilter: ['class', 'data-theme'],
  });
}
