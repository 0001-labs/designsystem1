import '../../../ds1/extensions/viskit/window';
import '../../../ds1/extensions/viskit/app-chrome';
import '../../../ds1/2-core/ds-button';
import { followPageTheme, whenNearby } from '../lib/example-controls';

whenNearby<HTMLElement>('.platform-examples ds-window', host => {
  const link = host.querySelector('a');
  if (!link) return;
  const frame = document.createElement('iframe');
  frame.title = link.textContent!;
  frame.src = link.href;
  if (host.hasAttribute('app')) frame.style.height = '240px';
  followPageTheme(frame);
  link.replaceWith(frame);
});

for (const button of document.querySelectorAll<HTMLElement>('[data-play-chat]')) {
  const frame = button.closest('figure')?.querySelector('ds-window');
  if (!frame) continue;
  const turn = { prompt: frame.prompt, tool: frame.tool, reply: frame.reply };
  let request = 0;
  button.addEventListener('click', async () => {
    const { chatScene } = await import('../../../ds1/extensions/viskit/chat');
    const scene = chatScene(frame, turn);
    if (request) {
      cancelAnimationFrame(request);
      scene.setTime(scene.durationMs);
      button.textContent = 'Replay';
      request = 0;
      return;
    }
    button.textContent = 'Finish';
    const start = performance.now();
    const draw = (now: number) => {
      if (!frame.isConnected) return;
      scene.setTime(now - start);
      if (!frame.busy && frame.reply === turn.reply) {
        button.textContent = 'Replay';
        request = 0;
      } else request = requestAnimationFrame(draw);
    };
    request = requestAnimationFrame(draw);
  });
}
