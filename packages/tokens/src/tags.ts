/**
 * Tag Colors
 *
 * Seven colors that tell kinds of things apart and never mean good or bad. They run from warm to cool, so a set of
 * kinds can be put in a loose order when that helps, such as from far-reaching to narrow. Like the syntax colors, they
 * are the same in every theme.
 *
 * Each reads at WCAG AA (4.5:1) as small text on a 10% tint of itself, in every theme and both modes. Some pairs look
 * alike to people with color blindness, so a tag always carries its label.
 */
export const tagColors = {
  light: {
    rose: '#b7314a',
    pink: '#ad3478',
    peach: '#9c4f1c',
    orchid: '#8a42ab',
    iris: '#5658c8',
    aqua: '#016f82',
    mist: '#586474',
  },
  dark: {
    rose: '#fe99a1',
    pink: '#fbaad8',
    peach: '#fac092',
    orchid: '#d29aee',
    iris: '#aeb8fe',
    aqua: '#8be2eb',
    mist: '#b5bfcb',
  },
} as const;

export type TagColor = keyof typeof tagColors.light;

/**
 * Severity Steps
 *
 * The two middle steps of a four-level scale: info, caution, serious, error. The same in every theme. Leave `warning`
 * out of such a scale: each theme has its own, and in some it's close to one of these.
 */
export const severityColors = {
  light: {
    caution: '#7d6004',
    cautionForeground: '#ffffff',
    serious: '#a54801',
    seriousForeground: '#ffffff',
  },
  dark: {
    caution: '#facc15',
    cautionForeground: '#1a1200',
    serious: '#ff8a3d',
    seriousForeground: '#1a1200',
  },
} as const;
