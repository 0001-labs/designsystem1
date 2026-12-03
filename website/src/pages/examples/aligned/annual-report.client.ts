  document.querySelectorAll<HTMLElement>('[data-chart]').forEach(chart => {
    const waffle = chart.querySelector<HTMLElement>('.waffle')!;
    chart.querySelectorAll<HTMLElement>('.key li').forEach(item => {
      const on = () => { waffle.dataset.pick = item.dataset.key; waffle.querySelectorAll<HTMLElement>('i').forEach(cell => cell.classList.toggle('picked', cell.dataset.key === item.dataset.key)); };
      const off = () => { delete waffle.dataset.pick; waffle.querySelectorAll('.picked').forEach(cell => cell.classList.remove('picked')); };
      item.addEventListener('pointerenter', on);
      item.addEventListener('focus', on);
      item.addEventListener('pointerleave', off);
      item.addEventListener('blur', off);
    });
  });
