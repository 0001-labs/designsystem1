export function mountCmsSidebarExample(page: HTMLElement & { closeDrawer(): void }) {
  const sidebar = page.querySelector("ds-sidebar")!;
  const narrow = matchMedia("(max-width: 599px)");
  let collapsed = false;
  const sync = () => {
    const compact = collapsed && !narrow.matches;
    sidebar.toggleAttribute("collapsed", compact);
    page.toggleAttribute("sidebar-collapsed", compact);
    if (!narrow.matches) page.closeDrawer();
  };
  narrow.addEventListener("change", sync);
  sidebar.addEventListener("sidebar-collapse", event => {
    collapsed = (event as CustomEvent<{ collapsed: boolean }>).detail.collapsed;
    sync();
  });
  sidebar.addEventListener("click", event => {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    sidebar.querySelector('[aria-current="page"]')?.removeAttribute("aria-current");
    link.setAttribute("aria-current", "page");
    page.querySelector("h2")!.textContent = link.querySelector("[data-sidebar-label]")!.textContent;
    page.closeDrawer();
  });
}

export const TABLE_DATA = [
  { product: "Atlas", users: 120, retention: "92%", status: "Active" },
  { product: "Harbor", users: 80, retention: "88%", status: "Active" },
  { product: "Meadow", users: 64, retention: "79%", status: "Paused" },
];
export const TABLE_FOOTER = { product: "Total", users: 264 };

export const HEAT_COUNTS = [0, 2, 5, 1, 0, 0, 3, 8, 4, 0, 1, 6, 12, 2, 0, 0, 7, 3, 9, 1, 0, 0, 2, 10, 5, 4, 0, 0, 1, 3, 6];

export function calendarEvents(kind: 'month' | 'swimlane' | 'activity' | 'heat') {
  const now = new Date();
  const month = (offset: number) => {
    const at = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}`;
  };
  const m = month(0);
  if (kind === 'heat') {
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return HEAT_COUNTS.slice(0, last).flatMap((count, index) => count ? [{ title: `${count} changes`, start: `${m}-${String(index + 1).padStart(2, '0')}`, count }] : []);
  }
  if (kind === 'activity') {
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const colours = ['var(--ds-apple-green)', 'var(--ds-yellow)', 'var(--ds-pink)'];
    return HEAT_COUNTS.slice(0, last).flatMap((count, index) => count ? [{ title: 'Purchase', start: `${m}-${String(index + 1).padStart(2, '0')}`, color: colours[count % colours.length] }] : []);
  }
  if (kind === 'swimlane') return [
    { title: 'Identity', start: `${month(-1)}-08`, end: `${m}-06`, color: 'var(--ds-zenith-blue)' },
    { title: 'Website', start: `${m}-02`, end: `${month(1)}-13`, color: 'var(--ds-apple-green)' },
    { title: 'Campaign', start: `${month(1)}-09`, end: `${month(2)}-04`, color: 'var(--ds-pink)' },
    { title: 'Print run', start: `${month(2)}-16`, end: `${month(2)}-20`, color: 'var(--ds-orange)' },
  ];
  return [
    { title: 'Design review', start: `${m}-03`, time: '10:00', color: 'var(--ds-zenith-blue)' },
    { title: 'Launch', start: `${m}-12`, end: `${m}-14`, color: 'var(--ds-apple-green)' },
    { title: 'Dentist', start: `${m}-12`, time: '08:30' },
    { title: 'Dinner', start: `${m}-12`, time: '19:00', color: 'var(--ds-pink)' },
    { title: 'Retreat', start: `${m}-21`, end: `${m}-24`, color: 'var(--ds-orange)' },
    { title: 'Invoices', start: `${m}-27` },
  ];
}
