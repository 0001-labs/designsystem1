  import '../../../ds1/extensions/viskit/coyeqD-device-bezel/device-bezel';
  import '../../../ds1/3-unit/cooKaf-select/ds-select';
  const example = document.querySelector<HTMLElement>('.bezel-example')!;
  example.querySelector<HTMLSelectElement>('.network-select')!.addEventListener('change', event => {
    example.querySelector('ds-device-bezel')!.network = (event.target as HTMLSelectElement).value;
  });
  example.addEventListener('bezel-error', () => {
    example.querySelector<HTMLElement>('.bezel-status')!.hidden = false;
  });
