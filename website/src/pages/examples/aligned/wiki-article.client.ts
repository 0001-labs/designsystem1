  const pop = document.getElementById('pop')!;
  const stage = document.querySelector<HTMLElement>('.wk')!;
  let hideTimer = 0;
  const show = (a: HTMLAnchorElement) => {
    clearTimeout(hideTimer);
    const ref = document.getElementById(`cite-${a.dataset.ref}`);
    if (!ref) return;
    pop.innerHTML = `<b>${a.dataset.ref}</b> ${ref.innerHTML}`;
    pop.hidden = false;
    const box = a.getBoundingClientRect();
    const base = stage.getBoundingClientRect();
    const wide = pop.offsetWidth;
    const left = Math.min(Math.max(0, box.left - base.left - 20), stage.clientWidth - wide - 20);
    pop.style.left = `${left}px`;
    pop.style.top = `${box.bottom - base.top + 6}px`;
  };
  const hide = () => { hideTimer = window.setTimeout(() => { pop.hidden = true; }, 120); };
  document.querySelectorAll<HTMLAnchorElement>('.wk-ref a').forEach(a => {
    a.addEventListener('pointerenter', () => show(a));
    a.addEventListener('pointerleave', hide);
    a.addEventListener('focus', () => show(a));
    a.addEventListener('blur', hide);
  });
  pop.addEventListener('pointerenter', () => clearTimeout(hideTimer));
  pop.addEventListener('pointerleave', hide);
