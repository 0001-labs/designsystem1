  import '../../../ds1/extensions/viskit/window';
  import '../../../ds1/extensions/viskit/device-bezel';
  import { whenNearby } from '../lib/example-controls';
  whenNearby<HTMLIFrameElement>('.example-device iframe[data-src]', frame => { frame.src = frame.dataset.src!; });
  document.querySelectorAll<HTMLElement>('.example-device').forEach(example=>{
    const container=example.closest('[data-preview-width]')?.parentElement || example.closest('.layout-example,.play,.examples-card,.not-content') || example.parentElement!;
    const update=()=>{const phone=!!example.closest('[data-phone]');const window=example.querySelector('ds-window')!;const bezel=example.querySelector('ds-device-bezel')!;window.frameless=phone;bezel.frameless=!phone;window.appearance=bezel.appearance=document.documentElement.classList.contains('dark-theme')?'dark':'light';};
    new MutationObserver(update).observe(container,{attributes:true,subtree:false});
    container.addEventListener('example-device-change',update);
    new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    update();
  });
