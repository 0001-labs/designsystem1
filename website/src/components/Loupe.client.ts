  for (const figure of document.querySelectorAll<HTMLElement>('[data-loupe]')) {
    const scene = figure.querySelector<HTMLElement>('[data-loupe-scene]');
    if (!scene) continue;
    const [homeX, homeY] = (figure.dataset.focus ?? '0 0').split(' ').map(Number);
    const columns = Number(getComputedStyle(figure).getPropertyValue('--w')) || 1;
    const rows = Number(getComputedStyle(figure).getPropertyValue('--h')) || 1;
    const look = (x: number, y: number) => {
      figure.style.setProperty('--fx', String(x));
      figure.style.setProperty('--fy', String(y));
    };
    scene.addEventListener('pointermove', (event) => {
      const box = scene.getBoundingClientRect();
      const pixel = box.width / (columns * 20);
      const x = Math.min(columns * 20, Math.max(0, (event.clientX - box.left) / pixel));
      const y = Math.min(rows * 20, Math.max(0, (event.clientY - box.top) / pixel));
      figure.dataset.looking = '';
      look(Math.round(x * 4) / 4, Math.round(y * 4) / 4);
    });
    scene.addEventListener('pointerleave', () => {
      delete figure.dataset.looking;
      look(homeX, homeY);
    });
  }
