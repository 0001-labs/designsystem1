import arrows from '@0001-labs/design-system-1/ds1/1-root/inter-arrows.css?raw';
import componentTokens from '@0001-labs/design-system-1/ds1/1-root/component-tokens.css?raw';
import componentMetrics from '@0001-labs/design-system-1/ds1/1-root/component-metrics.css?raw';
import motion from '@0001-labs/design-system-1/ds1/1-root/motion.css?raw';
import { LIBRARY_REVISION } from '@0001-labs/design-system-1/ds1/1-root/library-tokens';
import { portableArrows } from '../../../../scripts/public-fonts.mjs';
import { version } from '../../../../package.json';

export const templateStamp = `/* DS1 — version ${version}+${LIBRARY_REVISION} */`;

export const libraryTemplate = `${templateStamp}\n/* Design system 1 component library */\n${componentMetrics}\n${motion}\n${componentTokens.replace('@import "./inter-arrows.css";', portableArrows(arrows)).replace(/^@import[^;]+;\s*/gm, '')}`;

export function templateVersion(template = libraryTemplate): string {
  const stamped = /\/\* DS1 — version ([^*]+?) \*\//.exec(template);
  return stamped?.[1]?.trim() ?? 'components-1';
}
