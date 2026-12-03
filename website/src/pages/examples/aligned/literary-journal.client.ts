  const stage = document.getElementById('lj')!;
  const margin = document.getElementById('lj-margin')!;
  const hint = document.getElementById('lj-hint')!;

  function show(entry: HTMLElement | null) {
    if (!entry || document.documentElement.hasAttribute('data-narrow')) { margin.classList.remove('is-shown'); return; }
    const top = entry.getBoundingClientRect().top - stage.getBoundingClientRect().top;
    margin.style.setProperty('--at', `${top}px`);
    margin.textContent = entry.dataset.first ?? '';
    margin.classList.add('is-shown');
    hint.classList.add('is-gone');
  }
  stage.querySelectorAll<HTMLElement>('li[data-first]').forEach(entry => {
    entry.addEventListener('mouseenter', () => show(entry));
    entry.addEventListener('focus', () => show(entry));
    entry.addEventListener('mouseleave', () => { if (document.activeElement !== entry) show(null); });
    entry.addEventListener('blur', () => show(null));
  });
