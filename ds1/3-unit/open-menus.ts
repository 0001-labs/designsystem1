import type { Menu } from "./ds-menu";

const openMenus = new WeakMap<Document, Set<Menu>>();

export function openMenusOf(document: Document): Set<Menu> {
  let menus = openMenus.get(document);
  if (!menus) openMenus.set(document, menus = new Set());
  return menus;
}

export const topMenu = (document: Document): Menu | undefined => [...openMenusOf(document)].at(-1);

export function topFloatingMenu(document: Document): Menu | undefined {
  const menu = topMenu(document);
  return menu?.open && menu.floating ? menu : undefined;
}
