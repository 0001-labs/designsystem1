  import '../lib/public-preferences';
  import { connectCodeCopy } from '../lib/code-copy';
  import { connectOwner } from '../lib/owner';
  connectCodeCopy();
  import '../../../ds1/1-root/colrAj-device/device';
  const updateLayout = () => {
    const root = document.documentElement;
    root.toggleAttribute('data-docs-compact', root.clientWidth <= 599);
  };
  updateLayout();
  window.addEventListener('scaling-changed', updateLayout);
  window.addEventListener('resize', updateLayout);
  connectOwner();
