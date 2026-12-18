export const DESIGN_AXES = {
  corners: ["square", "rounded", "circular"],
  scale: ["quiet", "regular", "display"],
  spacing: ["tight", "regular", "airy"],
  surface: ["flat", "paper", "dark"],
  images: ["plain", "mono", "soft"],
  layout: ["minimal", "grid", "editorial"],
} as const;

export type DesignAxis = keyof typeof DESIGN_AXES;
export type DesignChoices = { [Axis in DesignAxis]: (typeof DESIGN_AXES)[Axis][number] };
export type Design = Partial<DesignChoices> & { headingTypeface?: string };

export const DEFAULT_DESIGN: DesignChoices = {
  corners: "rounded",
  scale: "regular",
  spacing: "regular",
  surface: "flat",
  images: "plain",
  layout: "minimal",
};

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .09 0"/></filter><rect width="120" height="120" filter="url(#n)"/></svg>',
)}")`;

const TOKENS: { [Axis in DesignAxis]: Partial<Record<DesignChoices[Axis], Record<string, string>>> } = {
  corners: {
    square: { "--ds-corner-size": "0px", "--ds-card-corner-size": "0px", "--ds-button-inset": "0.5px" },
    circular: { "--ds-corner-size": "999px", "--ds-card-corner-size": "20px", "--ds-button-inset": "5px" },
  },
  scale: {
    quiet: { "--ds-display-scale": "0.75" },
    display: { "--ds-display-scale": "1.5" },
  },
  spacing: {
    tight: { "--ds-space-scale": "0.5" },
    airy: { "--ds-space-scale": "2" },
  },
  surface: {
    paper: { "--ds-surface-grain": GRAIN },
    dark: { "color-scheme": "dark" },
  },
  images: {
    mono: { "--ds-image-filter": "grayscale(1) contrast(1.05)" },
    soft: { "--ds-image-filter": "saturate(0.8) contrast(0.94) brightness(1.03)" },
  },
  layout: {
    grid: { "--ds-design-measure": "44" },
    editorial: { "--ds-design-measure": "36" },
  },
};

export function normalizeDesign(input: Design | null | undefined): DesignChoices {
  const design = { ...DEFAULT_DESIGN } as Record<DesignAxis, string>;
  for (const axis of Object.keys(DESIGN_AXES) as DesignAxis[]) {
    const value = input?.[axis];
    if (value && (DESIGN_AXES[axis] as readonly string[]).includes(value)) design[axis] = value;
  }
  return design as DesignChoices;
}

export function designTokens(input: Design | null | undefined): Record<string, string> {
  const design = normalizeDesign(input);
  const tokens: Record<string, string> = {};
  for (const axis of Object.keys(DESIGN_AXES) as DesignAxis[]) {
    Object.assign(tokens, (TOKENS[axis] as Record<string, Record<string, string>>)[design[axis]]);
  }
  const heading = input?.headingTypeface?.trim();
  if (heading) tokens["--ds-typeface-heading"] = heading;
  return tokens;
}

export function designMeasure(input: Design | null | undefined, fallback: number): number {
  return Number(TOKENS.layout[normalizeDesign(input).layout]?.["--ds-design-measure"] ?? fallback);
}
