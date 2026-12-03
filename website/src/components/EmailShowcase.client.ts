  document.querySelectorAll<HTMLElement>('.email-showcase').forEach(root => {
    const examples = JSON.parse(root.querySelector('[data-emails]')!.textContent!) as {id:string;html:string;text:string}[];
    const example = root.querySelector<HTMLSelectElement>('[data-example]')!;
    const width = root.querySelector<HTMLSelectElement>('[data-width]')!;
    const theme = root.querySelector<HTMLSelectElement>('[data-theme]')!;
    const frame = root.querySelector('iframe')!;
    const update = () => {
      const selected = examples.find(e => e.id === example.value)!;
      frame.style.width = `${width.value}px`;
      frame.srcdoc = selected.html.replaceAll('(prefers-color-scheme:dark)', theme.value === 'dark' ? '(min-width:0px)' : '(max-width:0px)');
      root.querySelector('[data-text]')!.textContent = selected.text;
      root.querySelector('[data-html]')!.textContent = selected.html;
    };
    [example, width, theme].forEach(control => control.addEventListener('change', update));
    update();
  });
